import { createHash, randomBytes } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ejecutarTransaccionAcid } from "@/core/db";
import { registradorAuditoria } from "@/core/security/audit-logger";
import { obtenerContextoPeticion } from "@/core/security/client-ip";
import {
  HASH_DUMMY_TIEMPO_CONSTANTE,
  hashearContrasena,
  validarPoliticaContrasena,
  verificarContrasena,
} from "@/core/security/password";
import { limitadorLogin } from "@/core/security/rate-limiter";
import type {
  EventoCambioProductoResumen,
  EventoSeguridadResumen,
  ResultadoLogin,
  SesionActivaResumen,
  SesionAdminActiva,
} from "../domain/entities";
import { repositorioAuth } from "../infrastructure/drizzle-auth-repository";

const ES_PRODUCCION = process.env.NODE_ENV === "production";
export const NOMBRE_COOKIE_SESION = ES_PRODUCCION ? "__Host-oxy_ec_session" : "oxy_ec_session";
const DURACION_SESION_MS = 12 * 60 * 60 * 1000; // Máximo absoluto: 12 horas
const IDLE_TIMEOUT_MS = 60 * 60 * 1000; // Cierre por inactividad: 60 minutos
const INTERVALO_TOQUE_ACTIVIDAD_MS = 2 * 60 * 1000; // Actualizar actividad cada >= 2 min
const MAX_INTENTOS_FALLIDOS = 5;
const MINUTOS_BLOQUEO = 15;

const esquemaLogin = z.object({
  correo: z.string().trim().email("Ingresa un correo válido"),
  contrasena: z.string().min(1, "Ingresa tu contraseña").max(200),
});

const esquemaCambioContrasena = z.object({
  contrasenaActual: z.string().min(1, "Ingresa tu contraseña actual"),
  contrasenaNueva: z
    .string()
    .min(12, "La nueva contraseña debe tener al menos 12 caracteres")
    .max(200),
});

/**
 * Validación fail-closed de SESSION_SECRET (CWE-798):
 * nunca permite derivar sesiones con cadena vacía.
 */
function obtenerSecretoSesion(): string {
  const secreto = (process.env.SESSION_SECRET ?? "").trim();
  if (secreto.length < 32) {
    throw new Error(
      "SESSION_SECRET no está configurada o tiene menos de 32 caracteres. Acceso bloqueado por seguridad."
    );
  }
  return secreto;
}

function hashearTokenSesion(tokenPlano: string): string {
  const secreto = obtenerSecretoSesion();
  return createHash("sha256").update(`${tokenPlano}:${secreto}`).digest("hex");
}

function esBaseDatosConfigurada(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

/**
 * Obtiene la sesión administrativa validándola en PostgreSQL + verificando idle timeout
 * (MITRE T1539 / T1565.001 / OWASP ASVS 3.3).
 */
export async function obtenerSesionAdminActual(): Promise<SesionAdminActiva | null> {
  const cookieStore = await cookies();
  const tokenPlano = cookieStore.get(NOMBRE_COOKIE_SESION)?.value;
  if (!esBaseDatosConfigurada() || !tokenPlano || tokenPlano.length < 32) return null;

  let tokenHash: string;
  try {
    tokenHash = hashearTokenSesion(tokenPlano);
  } catch {
    return null;
  }

  const sesion = await repositorioAuth.buscarSesionActivaPorTokenHash(tokenHash);
  if (!sesion) return null;

  const ahoraMs = Date.now();
  const inactividadMs = ahoraMs - sesion.ultimaActividadEn.getTime();

  // Revocar sesión automáticamente si superó el límite de inactividad (60 min)
  if (inactividadMs > IDLE_TIMEOUT_MS) {
    await repositorioAuth.eliminarSesionPorId(sesion.sesionId).catch(() => undefined);
    return null;
  }

  // Renovar marca de última actividad (con throttle para evitar escrituras innecesarias)
  if (inactividadMs >= INTERVALO_TOQUE_ACTIVIDAD_MS) {
    await repositorioAuth.tocarActividadSesion(sesion.sesionId).catch(() => undefined);
  }

  return sesion;
}

/**
 * Defensa en Profundidad (MITRE T1565.001):
 * Toda vista protegida y toda Server Action administrativa DEBE invocar esta función.
 */
export async function requerirSesionAdmin(): Promise<SesionAdminActiva> {
  const sesion = await obtenerSesionAdminActual();
  if (!sesion) {
    redirect("/admin/login");
  }
  return sesion;
}

/**
 * Versión para Route Handlers / APIs (lanza error en lugar de redirigir).
 */
export async function requerirSesionAdminApi(): Promise<SesionAdminActiva> {
  const sesion = await obtenerSesionAdminActual();
  if (!sesion) {
    throw new Error("NO_AUTORIZADO");
  }
  return sesion;
}

/**
 * Caso de uso: Iniciar sesión del único administrador con tiempo constante (anti CWE-208),
 * bloqueo anti-fuerza bruta, actualización transparente a scrypt v2 y transacción ACID.
 */
export async function iniciarSesionAdmin(datosCrudos: {
  correo: string;
  contrasena: string;
}): Promise<ResultadoLogin> {
  if (!esBaseDatosConfigurada()) {
    return {
      exito: false,
      mensajeError:
        "La base de datos todavía no está conectada. Configura DATABASE_URL en .env.local primero.",
    };
  }

  try {
    obtenerSecretoSesion();
  } catch {
    return {
      exito: false,
      mensajeError:
        "La clave de seguridad de sesiones no está configurada correctamente en el servidor.",
    };
  }

  const validacion = esquemaLogin.safeParse(datosCrudos);
  if (!validacion.success) {
    return {
      exito: false,
      mensajeError: "Correo o contraseña inválidos.",
    };
  }

  const contexto = await obtenerContextoPeticion();
  const limite = limitadorLogin.verificarYConsumir(`login:${contexto.direccionIp}`);
  if (!limite.permitido) {
    const minutos = Math.ceil(limite.reintentarEnSegundos / 60);
    return {
      exito: false,
      mensajeError: `Demasiados intentos seguidos. Por seguridad, intenta nuevamente en ${minutos} minuto(s).`,
    };
  }

  const { correo, contrasena } = validacion.data;
  const usuario = await repositorioAuth.buscarUsuarioPorCorreo(correo);

  if (!usuario) {
    // Igualar tiempo de respuesta con scrypt dummy para mitigar enumeración de correo (CWE-208)
    await verificarContrasena(contrasena, HASH_DUMMY_TIEMPO_CONSTANTE).catch(() => false);
    await registradorAuditoria.registrar({
      accion: "LOGIN_FALLIDO_USUARIO_INEXISTENTE",
      tipoEntidad: "auth",
      detalle: { correoIntentado: correo.toLowerCase() },
      direccionIp: contexto.direccionIp,
    });
    return { exito: false, mensajeError: "Correo o contraseña incorrectos." };
  }

  const ahora = new Date();
  if (usuario.bloqueadoHasta && usuario.bloqueadoHasta > ahora) {
    const minsRestantes = Math.max(
      1,
      Math.ceil((usuario.bloqueadoHasta.getTime() - ahora.getTime()) / 60_000)
    );
    return {
      exito: false,
      mensajeError: `Acceso bloqueado temporalmente por seguridad. Intenta en ${minsRestantes} minuto(s).`,
    };
  }

  const claveValida = await verificarContrasena(contrasena, usuario.contrasenaHash);
  if (!claveValida) {
    const nuevosIntentos = usuario.intentosFallidos + 1;
    const debeBloquear = nuevosIntentos >= MAX_INTENTOS_FALLIDOS;
    const bloqueadoHasta = debeBloquear
      ? new Date(ahora.getTime() + MINUTOS_BLOQUEO * 60_000)
      : null;

    await ejecutarTransaccionAcid(async (tx) => {
      await repositorioAuth.registrarIntentoFallido(
        usuario.id,
        debeBloquear ? 0 : nuevosIntentos,
        bloqueadoHasta,
        tx
      );
      await registradorAuditoria.registrar(
        {
          usuarioId: usuario.id,
          accion: debeBloquear ? "CUENTA_BLOQUEADA_FUERZA_BRUTA" : "LOGIN_FALLIDO",
          tipoEntidad: "auth",
          entidadId: usuario.id,
          detalle: { intentos: nuevosIntentos, bloqueada: debeBloquear },
          direccionIp: contexto.direccionIp,
        },
        tx
      );
    });

    if (debeBloquear) {
      return {
        exito: false,
        mensajeError: `Por seguridad, la cuenta se bloqueó durante ${MINUTOS_BLOQUEO} minutos tras varios intentos fallidos.`,
      };
    }

    return { exito: false, mensajeError: "Correo o contraseña incorrectos." };
  }

  // Migración transparente de hash heredado scrypt$ a scrypt2$ endurecido
  const necesitaRehash = usuario.contrasenaHash.startsWith("scrypt$");
  const hashEndurecido = necesitaRehash ? await hashearContrasena(contrasena) : null;

  // Login válido: transacción ACID que reinicia intentos, crea sesión y audita
  const tokenPlano = randomBytes(32).toString("hex");
  const tokenHash = hashearTokenSesion(tokenPlano);
  const expiraEn = new Date(ahora.getTime() + DURACION_SESION_MS);

  await ejecutarTransaccionAcid(async (tx) => {
    if (hashEndurecido) {
      await repositorioAuth.actualizarContrasena(usuario.id, hashEndurecido, tx);
    }
    await repositorioAuth.reiniciarIntentosFallidos(usuario.id, tx);
    await repositorioAuth.limpiarSesionesExpiradas(tx);
    const sesionId = await repositorioAuth.crearSesion(
      {
        usuarioId: usuario.id,
        tokenHash,
        direccionIp: contexto.direccionIp,
        agenteUsuario: contexto.agenteUsuario,
        expiraEn,
      },
      tx
    );
    await registradorAuditoria.registrar(
      {
        usuarioId: usuario.id,
        accion: "LOGIN_EXITOSO",
        tipoEntidad: "auth",
        entidadId: sesionId,
        direccionIp: contexto.direccionIp,
      },
      tx
    );
  });

  limitadorLogin.reiniciar(`login:${contexto.direccionIp}`);

  const cookieStore = await cookies();
  cookieStore.set(NOMBRE_COOKIE_SESION, tokenPlano, {
    httpOnly: true,
    secure: ES_PRODUCCION,
    sameSite: ES_PRODUCCION ? "strict" : "lax",
    path: "/",
    expires: expiraEn,
  });

  return { exito: true };
}

/**
 * Caso de uso: Cerrar sesión revocando el registro en PostgreSQL y borrando la cookie.
 */
export async function cerrarSesionAdmin(): Promise<void> {
  const cookieStore = await cookies();
  const tokenPlano = cookieStore.get(NOMBRE_COOKIE_SESION)?.value;
  const contexto = await obtenerContextoPeticion();

  if (tokenPlano && esBaseDatosConfigurada()) {
    try {
      const tokenHash = hashearTokenSesion(tokenPlano);
      const sesion = await repositorioAuth.buscarSesionActivaPorTokenHash(tokenHash);

      await ejecutarTransaccionAcid(async (tx) => {
        await repositorioAuth.eliminarSesionPorTokenHash(tokenHash, tx);
        if (sesion) {
          await registradorAuditoria.registrar(
            {
              usuarioId: sesion.usuarioId,
              accion: "LOGOUT",
              tipoEntidad: "auth",
              entidadId: sesion.sesionId,
              direccionIp: contexto.direccionIp,
            },
            tx
          );
        }
      });
    } catch {
      // Garantiza borrado de cookie incluso si falló lectura previa
    }
  }

  cookieStore.delete(NOMBRE_COOKIE_SESION);
}

/**
 * Caso de uso: Cambiar contraseña del administrador aplicando política NIST 800-63B
 * y revocando todas las demás sesiones activas.
 */
export async function cambiarContrasenaAdmin(datosCrudos: {
  contrasenaActual: string;
  contrasenaNueva: string;
}): Promise<{ exito: boolean; mensaje: string }> {
  const sesion = await requerirSesionAdmin();
  const validacion = esquemaCambioContrasena.safeParse(datosCrudos);
  if (!validacion.success) {
    const msg = validacion.error.issues[0]?.message ?? "Revisa los campos ingresados.";
    return { exito: false, mensaje: msg };
  }

  const politica = validarPoliticaContrasena(validacion.data.contrasenaNueva);
  if (!politica.valida) {
    return {
      exito: false,
      mensaje: politica.mensaje ?? "La nueva contraseña no cumple con las reglas de seguridad.",
    };
  }

  if (validacion.data.contrasenaActual === validacion.data.contrasenaNueva) {
    return {
      exito: false,
      mensaje: "La nueva contraseña debe ser diferente a la actual.",
    };
  }

  const usuario = await repositorioAuth.buscarUsuarioPorId(sesion.usuarioId);
  if (!usuario) {
    return { exito: false, mensaje: "No se encontró tu cuenta administrativa." };
  }

  const actualValida = await verificarContrasena(
    validacion.data.contrasenaActual,
    usuario.contrasenaHash
  );
  if (!actualValida) {
    return { exito: false, mensaje: "Tu contraseña actual no coincide." };
  }

  const nuevoHash = await hashearContrasena(validacion.data.contrasenaNueva);
  const contexto = await obtenerContextoPeticion();

  await ejecutarTransaccionAcid(async (tx) => {
    await repositorioAuth.actualizarContrasena(usuario.id, nuevoHash, tx);
    await repositorioAuth.eliminarOtrasSesionesUsuario(usuario.id, sesion.sesionId, tx);
    await registradorAuditoria.registrar(
      {
        usuarioId: usuario.id,
        accion: "CAMBIO_CONTRASENA",
        tipoEntidad: "auth",
        entidadId: usuario.id,
        direccionIp: contexto.direccionIp,
      },
      tx
    );
  });

  return {
    exito: true,
    mensaje: "Tu contraseña se actualizó correctamente y cerramos cualquier otra sesión abierta.",
  };
}

/**
 * Obtiene sesiones activas y actividad reciente para /admin/seguridad.
 */
export async function obtenerPanelSeguridadAdmin(): Promise<{
  sesionActualId: string;
  sesionesActivas: SesionActivaResumen[];
  eventosRecientes: EventoSeguridadResumen[];
  cambiosProductos: EventoCambioProductoResumen[];
}> {
  const sesion = await requerirSesionAdmin();
  const [sesionesActivas, eventosRecientes, cambiosProductos] = await Promise.all([
    repositorioAuth.listarSesionesActivasUsuario(sesion.usuarioId),
    repositorioAuth.listarEventosSeguridadRecientes(sesion.usuarioId, 8),
    repositorioAuth.listarCambiosProductosRecientes(150),
  ]);

  return {
    sesionActualId: sesion.sesionId,
    sesionesActivas,
    eventosRecientes,
    cambiosProductos,
  };
}

/**
 * Revoca todas las demás sesiones abiertas del administrador (mantiene solo la actual).
 */
export async function cerrarOtrasSesionesAdmin(): Promise<{ exito: boolean; mensaje: string }> {
  const sesion = await requerirSesionAdmin();
  const contexto = await obtenerContextoPeticion();

  let cerradas = 0;
  await ejecutarTransaccionAcid(async (tx) => {
    cerradas = await repositorioAuth.eliminarOtrasSesionesUsuario(
      sesion.usuarioId,
      sesion.sesionId,
      tx
    );
    await registradorAuditoria.registrar(
      {
        usuarioId: sesion.usuarioId,
        accion: "REVOCAR_OTRAS_SESIONES",
        tipoEntidad: "auth",
        entidadId: sesion.sesionId,
        detalle: { sesionesCerradas: cerradas },
        direccionIp: contexto.direccionIp,
      },
      tx
    );
  });

  return {
    exito: true,
    mensaje:
      cerradas > 0
        ? `Listo: se cerraron ${cerradas} sesión(es) en otros dispositivos.`
        : "Solo tienes esta sesión abierta en este momento.",
  };
}
