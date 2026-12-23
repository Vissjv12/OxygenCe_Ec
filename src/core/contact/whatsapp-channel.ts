import type { IContactChannel, ParametrosContactoProducto } from "@/core/contracts";
import { sanitizarNumeroWhatsApp } from "@/core/security/safe-url";

/**
 * Implementación concreta de IContactChannel para conversión directa a WhatsApp.
 * SRP: únicamente interpola plantillas y genera enlaces https://wa.me seguros.
 */
export class CanalWhatsApp implements IContactChannel {
  construirEnlaceProducto(params: ParametrosContactoProducto): string {
    const digitos = sanitizarNumeroWhatsApp(params.numeroDestino);

    const mensaje = params.plantillaMensaje
      .replaceAll("{producto}", params.nombreProducto)
      .replaceAll("{presentacion}", params.presentacion ?? "Estándar")
      .replaceAll("{precio}", params.precioUsd ?? "Consultar")
      .replaceAll("{enlace}", params.enlaceProducto ?? "")
      .replace(/\s{2,}/g, " ")
      .trim();

    return `https://wa.me/${digitos}?text=${encodeURIComponent(mensaje)}`;
  }

  construirEnlaceDirecto(numeroDestino: string, mensaje: string): string {
    const digitos = sanitizarNumeroWhatsApp(numeroDestino);
    return `https://wa.me/${digitos}?text=${encodeURIComponent(mensaje.trim())}`;
  }
}

export const canalWhatsApp = new CanalWhatsApp();
