"use server";

import {
  actualizarConfiguracionWhatsApp,
  actualizarRedesYContacto,
} from "../application/settings-service";

export interface EstadoAccionConfig {
  exito: boolean;
  mensaje: string;
}

export async function accionGuardarWhatsApp(
  _estadoPrevio: EstadoAccionConfig,
  formData: FormData
): Promise<EstadoAccionConfig> {
  return actualizarConfiguracionWhatsApp({
    numero: String(formData.get("numero") ?? ""),
    plantillaProducto: String(formData.get("plantillaProducto") ?? ""),
    botonFlotante: formData.get("botonFlotante") === "on",
  });
}

export async function accionGuardarRedesContacto(
  _estadoPrevio: EstadoAccionConfig,
  formData: FormData
): Promise<EstadoAccionConfig> {
  return actualizarRedesYContacto({
    anuncioTexto: String(formData.get("anuncioTexto") ?? ""),
    marcaTagline: String(formData.get("marcaTagline") ?? ""),
    ubicacion: String(formData.get("ubicacion") ?? ""),
    correo: String(formData.get("correo") ?? ""),
    horario: String(formData.get("horario") ?? ""),
    instagram: String(formData.get("instagram") ?? ""),
    facebook: String(formData.get("facebook") ?? ""),
    tiktok: String(formData.get("tiktok") ?? ""),
    youtube: String(formData.get("youtube") ?? ""),
  });
}
