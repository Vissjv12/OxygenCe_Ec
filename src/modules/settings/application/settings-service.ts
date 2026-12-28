import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ejecutarTransaccionAcid } from "@/core/db";
import { registradorAuditoria } from "@/core/security/audit-logger";
import { obtenerContextoPeticion } from "@/core/security/client-ip";
import { esUrlExternaSegura, sanitizarNumeroWhatsApp } from "@/core/security/safe-url";
import { requerirSesionAdmin } from "@/modules/auth/application/session-service";
import type {
  ConfiguracionGlobalCompleta,
  ConfiguracionRedesContacto,
  ConfiguracionWhatsApp,
} from "../domain/entities";
import { repositorioConfiguracion } from "../infrastructure/drizzle-settings-repository";

const esquemaWhatsApp = z.object({
  numero: z.string().trim().min(8, "Ingresa un número de WhatsApp válido").max(25),
  plantillaProducto: z
    .string()
    .trim()
    .min(10, "Escribe un mensaje un poco más descriptivo para tus clientes")
    .max(500, "El mensaje no debe superar 500 caracteres"),
  botonFlotante: z.boolean(),
});

const urlOpcionalSegura = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || esUrlExternaSegura(v), {
    message: "Los enlaces de redes sociales deben comenzar con https://",
  });

const esquemaRedesContacto = z.object({
  anuncioTexto: z.string().trim().max(180, "El aviso superior es demasiado largo"),
  marcaTagline: z.string().trim().max(120, "La frase de marca es demasiado larga"),
  ubicacion: z.string().trim().max(200),
  correo: z
    .string()
    .trim()
    .max(150)
    .refine((v) => v === "" || z.string().email().safeParse(v).success, {
      message: "Ingresa un correo electrónico válido",
    }),
  horario: z.string().trim().max(150),
  instagram: urlOpcionalSegura,
  facebook: urlOpcionalSegura,
  tiktok: urlOpcionalSegura,
  youtube: urlOpcionalSegura,
});

export async function obtenerConfiguracionGlobal(): Promise<ConfiguracionGlobalCompleta> {
  const mapa = await repositorioConfiguracion.obtenerTodas();

  const whatsapp: ConfiguracionWhatsApp = {
    numero: mapa.get("whatsapp_numero") ?? "+593990000000",
    plantillaProducto:
      mapa.get("whatsapp_plantilla_producto") ??
      "Hola, estoy interesado en {producto} ({presentacion}) de ${precio} USD. ¿Tienen disponibilidad en Ecuador?",
    botonFlotante: (mapa.get("whatsapp_boton_flotante") ?? "true") === "true",
  };

  const redesContacto: ConfiguracionRedesContacto = {
    anuncioTexto:
      mapa.get("anuncio_texto") ??
      "Envíos a todo el Ecuador · Asesoría dermocosmética directa por WhatsApp",
    marcaTagline: mapa.get("marca_tagline") ?? "breathe life into your skin · Ecuador",
    ubicacion: mapa.get("contacto_ubicacion") ?? "Quito, Ecuador · Envíos a todo el país",
    correo: mapa.get("contacto_correo") ?? "ventas@oxygenceuticals-ec.com",
    horario: mapa.get("contacto_horario") ?? "Lunes a Sábado · 9:00 a 18:00",
    instagram: mapa.get("red_instagram") ?? "",
    facebook: mapa.get("red_facebook") ?? "",
    tiktok: mapa.get("red_tiktok") ?? "",
    youtube: mapa.get("red_youtube") ?? "",
  };

  return { whatsapp, redesContacto };
}

export async function actualizarConfiguracionWhatsApp(
  datos: ConfiguracionWhatsApp
): Promise<{ exito: boolean; mensaje: string }> {
  const sesion = await requerirSesionAdmin();
  const validacion = esquemaWhatsApp.safeParse(datos);
  if (!validacion.success) {
    return {
      exito: false,
      mensaje: validacion.error.issues[0]?.message ?? "Revisa los datos ingresados.",
    };
  }

  let numeroLimpio: string;
  try {
    const digitos = sanitizarNumeroWhatsApp(validacion.data.numero);
    numeroLimpio = `+${digitos}`;
  } catch (error) {
    return {
      exito: false,
      mensaje: error instanceof Error ? error.message : "Número de WhatsApp inválido.",
    };
  }

  const contexto = await obtenerContextoPeticion();

  await ejecutarTransaccionAcid(async (tx) => {
    await repositorioConfiguracion.guardarLote(
      [
        { clave: "whatsapp_numero", grupo: "whatsapp", valor: numeroLimpio },
        {
          clave: "whatsapp_plantilla_producto",
          grupo: "whatsapp",
          valor: validacion.data.plantillaProducto,
        },
        {
          clave: "whatsapp_boton_flotante",
          grupo: "whatsapp",
          valor: validacion.data.botonFlotante ? "true" : "false",
        },
      ],
      tx
    );

    await registradorAuditoria.registrar(
      {
        usuarioId: sesion.usuarioId,
        accion: "CONFIGURACION_ACTUALIZADA",
        tipoEntidad: "whatsapp",
        entidadId: "whatsapp_numero",
        detalle: {
          numeroNuevo: numeroLimpio,
          botonFlotante: validacion.data.botonFlotante,
        },
        direccionIp: contexto.direccionIp,
      },
      tx
    );
  });

  revalidatePath("/");
  revalidatePath("/productos");
  revalidatePath("/admin");
  revalidatePath("/admin/whatsapp");

  return { exito: true, mensaje: "Tu WhatsApp se actualizó en toda la página web." };
}

export async function actualizarRedesYContacto(
  datos: ConfiguracionRedesContacto
): Promise<{ exito: boolean; mensaje: string }> {
  const sesion = await requerirSesionAdmin();
  const validacion = esquemaRedesContacto.safeParse(datos);
  if (!validacion.success) {
    return {
      exito: false,
      mensaje: validacion.error.issues[0]?.message ?? "Revisa los enlaces y campos ingresados.",
    };
  }

  const d = validacion.data;
  const contexto = await obtenerContextoPeticion();

  await ejecutarTransaccionAcid(async (tx) => {
    await repositorioConfiguracion.guardarLote(
      [
        { clave: "anuncio_texto", grupo: "anuncio", valor: d.anuncioTexto },
        { clave: "marca_tagline", grupo: "marca", valor: d.marcaTagline },
        { clave: "contacto_ubicacion", grupo: "contacto", valor: d.ubicacion },
        { clave: "contacto_correo", grupo: "contacto", valor: d.correo },
        { clave: "contacto_horario", grupo: "contacto", valor: d.horario },
        { clave: "red_instagram", grupo: "redes", valor: d.instagram },
        { clave: "red_facebook", grupo: "redes", valor: d.facebook },
        { clave: "red_tiktok", grupo: "redes", valor: d.tiktok },
        { clave: "red_youtube", grupo: "redes", valor: d.youtube },
      ],
      tx
    );

    await registradorAuditoria.registrar(
      {
        usuarioId: sesion.usuarioId,
        accion: "CONFIGURACION_ACTUALIZADA",
        tipoEntidad: "redes_contacto",
        detalle: { camposActualizados: ["anuncio", "contacto", "redes"] },
        direccionIp: contexto.direccionIp,
      },
      tx
    );
  });

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/configuracion");

  return {
    exito: true,
    mensaje: "Tus redes sociales y datos de contacto ya están actualizados en la página.",
  };
}
