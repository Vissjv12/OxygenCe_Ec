import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ejecutarTransaccionAcid } from "@/core/db";
import type { ImagenElementoJson } from "@/core/db/schema";
import { registradorAuditoria } from "@/core/security/audit-logger";
import { obtenerContextoPeticion } from "@/core/security/client-ip";
import {
  esRutaInternaSegura,
  esUrlExternaSegura,
  validarDestinoRedireccion,
} from "@/core/security/safe-url";
import { generarSlug } from "@/core/utils/slug";
import { requerirSesionAdmin } from "@/modules/auth/application/session-service";
import type { SeccionConElementos } from "../domain/entities";
import { repositorioSecciones } from "../infrastructure/drizzle-sections-repository";

const esquemaTextosSeccion = z.object({
  id: z.string().uuid(),
  titulo: z.string().trim().min(2, "Escribe un título").max(160),
  subtitulo: z.string().trim().max(300).optional().default(""),
});

const esquemaImagen = z.object({
  url: z
    .string()
    .trim()
    .refine((v) => esUrlExternaSegura(v) || esRutaInternaSegura(v), {
      message: "La URL de la foto debe usar https:// o una ruta local válida",
    }),
  publicIdNube: z.string().optional(),
  textoAlternativo: z.string().max(200).optional(),
  ordenVisual: z.number().int().min(0),
});

const esquemaElemento = z.object({
  id: z.string().uuid().optional(),
  seccionId: z.string().uuid(),
  titulo: z.string().trim().min(2, "Escribe un título").max(180),
  subtitulo: z.string().trim().max(300).optional().default(""),
  descripcion: z.string().trim().max(2000).optional().default(""),
  imagenesJson: z.array(esquemaImagen).max(10).default([]),
  textoBoton: z.string().trim().max(80).optional().default(""),
  tipoRedireccion: z.enum(["whatsapp", "url_externa", "ruta_interna"]).default("whatsapp"),
  urlDestino: z.string().trim().max(500).optional().default(""),
  activo: z.boolean().default(true),
});

export async function listarSeccionesConElementos(): Promise<SeccionConElementos[]> {
  return repositorioSecciones.listarTodasConElementos();
}

export async function alternarVisibilidadSeccion(
  id: string,
  habilitada: boolean
): Promise<{ exito: boolean; mensaje: string }> {
  const sesion = await requerirSesionAdmin();
  const contexto = await obtenerContextoPeticion();

  await ejecutarTransaccionAcid(async (tx) => {
    await repositorioSecciones.actualizarVisibilidad(id, habilitada, tx);
    await registradorAuditoria.registrar(
      {
        usuarioId: sesion.usuarioId,
        accion: "SECCION_ACTUALIZADA",
        tipoEntidad: "seccion",
        entidadId: id,
        detalle: { habilitada },
        direccionIp: contexto.direccionIp,
      },
      tx
    );
  });

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/secciones");

  return {
    exito: true,
    mensaje: habilitada ? "Sección activada en tu página." : "Sección ocultada de tu página.",
  };
}

export async function moverOrdenSeccion(
  id: string,
  direccion: "subir" | "bajar"
): Promise<{ exito: boolean; mensaje: string }> {
  const sesion = await requerirSesionAdmin();
  const secciones = await repositorioSecciones.listarTodasConElementos();
  const indice = secciones.findIndex((s) => s.id === id);
  if (indice === -1) {
    return { exito: false, mensaje: "No encontramos esa parte de la página." };
  }

  const indiceVecino = direccion === "subir" ? indice - 1 : indice + 1;
  const actual = secciones[indice];
  const vecino = secciones[indiceVecino];
  if (!actual || !vecino) {
    return { exito: false, mensaje: "Esta parte ya está en el extremo de la lista." };
  }

  const contexto = await obtenerContextoPeticion();
  await ejecutarTransaccionAcid(async (tx) => {
    await repositorioSecciones.actualizarOrden(actual.id, vecino.ordenVisual, tx);
    await repositorioSecciones.actualizarOrden(vecino.id, actual.ordenVisual, tx);
    await registradorAuditoria.registrar(
      {
        usuarioId: sesion.usuarioId,
        accion: "SECCION_ACTUALIZADA",
        tipoEntidad: "seccion",
        entidadId: actual.id,
        detalle: { accionOrden: direccion },
        direccionIp: contexto.direccionIp,
      },
      tx
    );
  });

  revalidatePath("/");
  revalidatePath("/admin/secciones");
  return { exito: true, mensaje: "Orden actualizado." };
}

export async function actualizarTextosSeccion(datos: {
  id: string;
  titulo: string;
  subtitulo?: string;
}): Promise<{ exito: boolean; mensaje: string }> {
  const sesion = await requerirSesionAdmin();
  const validacion = esquemaTextosSeccion.safeParse(datos);
  if (!validacion.success) {
    return {
      exito: false,
      mensaje: validacion.error.issues[0]?.message ?? "Revisa el título ingresado.",
    };
  }

  const contexto = await obtenerContextoPeticion();
  await ejecutarTransaccionAcid(async (tx) => {
    await repositorioSecciones.actualizarTextos(
      validacion.data.id,
      validacion.data.titulo,
      validacion.data.subtitulo || null,
      tx
    );
    await registradorAuditoria.registrar(
      {
        usuarioId: sesion.usuarioId,
        accion: "SECCION_ACTUALIZADA",
        tipoEntidad: "seccion",
        entidadId: validacion.data.id,
        detalle: { titulo: validacion.data.titulo },
        direccionIp: contexto.direccionIp,
      },
      tx
    );
  });

  revalidatePath("/");
  revalidatePath("/admin/secciones");
  return { exito: true, mensaje: "Cambios guardados en esta parte de tu página." };
}

export async function guardarElementoSeccion(datos: {
  id?: string;
  seccionId: string;
  titulo: string;
  subtitulo?: string;
  descripcion?: string;
  imagenesJson?: ImagenElementoJson[];
  textoBoton?: string;
  tipoRedireccion?: "whatsapp" | "url_externa" | "ruta_interna";
  urlDestino?: string;
  activo?: boolean;
}): Promise<{ exito: boolean; mensaje: string }> {
  const sesion = await requerirSesionAdmin();
  const validacion = esquemaElemento.safeParse(datos);
  if (!validacion.success) {
    return {
      exito: false,
      mensaje: validacion.error.issues[0]?.message ?? "Revisa los campos del contenido.",
    };
  }

  const d = validacion.data;
  if (d.urlDestino && !validarDestinoRedireccion(d.tipoRedireccion, d.urlDestino)) {
    return {
      exito: false,
      mensaje:
        d.tipoRedireccion === "url_externa"
          ? "El enlace externo debe empezar con https://"
          : "La ruta interna debe empezar con / (por ejemplo /productos)",
    };
  }

  const contexto = await obtenerContextoPeticion();
  await ejecutarTransaccionAcid(async (tx) => {
    const guardado = await repositorioSecciones.guardarElemento(
      {
        id: d.id,
        seccionId: d.seccionId,
        slug: generarSlug(d.titulo) || "contenido",
        titulo: d.titulo,
        subtitulo: d.subtitulo || null,
        descripcion: d.descripcion || null,
        imagenesJson: d.imagenesJson,
        textoBoton: d.textoBoton || null,
        tipoRedireccion: d.tipoRedireccion,
        urlDestino: d.urlDestino || null,
        activo: d.activo,
      },
      tx
    );

    await registradorAuditoria.registrar(
      {
        usuarioId: sesion.usuarioId,
        accion: "SECCION_ACTUALIZADA",
        tipoEntidad: "elemento_seccion",
        entidadId: guardado.id,
        detalle: { titulo: guardado.titulo, seccionId: d.seccionId },
        direccionIp: contexto.direccionIp,
      },
      tx
    );
  });

  revalidatePath("/");
  revalidatePath("/admin/secciones");
  return { exito: true, mensaje: "Contenido guardado correctamente." };
}

export async function eliminarElementoSeccion(
  elementoId: string
): Promise<{ exito: boolean; mensaje: string }> {
  const sesion = await requerirSesionAdmin();
  const contexto = await obtenerContextoPeticion();

  await ejecutarTransaccionAcid(async (tx) => {
    await repositorioSecciones.eliminarElemento(elementoId, tx);
    await registradorAuditoria.registrar(
      {
        usuarioId: sesion.usuarioId,
        accion: "SECCION_ACTUALIZADA",
        tipoEntidad: "elemento_seccion",
        entidadId: elementoId,
        detalle: { eliminado: true },
        direccionIp: contexto.direccionIp,
      },
      tx
    );
  });

  revalidatePath("/");
  revalidatePath("/admin/secciones");
  return { exito: true, mensaje: "Elemento eliminado." };
}
