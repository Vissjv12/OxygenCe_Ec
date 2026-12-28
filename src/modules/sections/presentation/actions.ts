"use server";

import type { ImagenElementoJson } from "@/core/db/schema";
import {
  actualizarTextosSeccion,
  alternarVisibilidadSeccion,
  eliminarElementoSeccion,
  guardarElementoSeccion,
  moverOrdenSeccion,
} from "../application/sections-service";

export async function accionAlternarSeccion(id: string, habilitada: boolean) {
  return alternarVisibilidadSeccion(id, habilitada);
}

export async function accionMoverSeccion(id: string, direccion: "subir" | "bajar") {
  return moverOrdenSeccion(id, direccion);
}

export async function accionGuardarTextosSeccion(datos: {
  id: string;
  titulo: string;
  subtitulo: string;
}) {
  return actualizarTextosSeccion(datos);
}

export async function accionGuardarElementoSeccion(datos: {
  id?: string;
  seccionId: string;
  titulo: string;
  subtitulo: string;
  descripcion: string;
  imagenesJson: ImagenElementoJson[];
  textoBoton: string;
  tipoRedireccion: "whatsapp" | "url_externa" | "ruta_interna";
  urlDestino: string;
  activo: boolean;
}) {
  return guardarElementoSeccion(datos);
}

export async function accionEliminarElementoSeccion(elementoId: string) {
  return eliminarElementoSeccion(elementoId);
}
