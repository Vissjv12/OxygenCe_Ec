export type TipoEventoPublico =
  | "visita_producto"
  | "clic_whatsapp_producto"
  | "clic_whatsapp_general"
  | "visita_seccion"
  | "quiz_completado"
  | "busqueda";

/**
 * Envío silencioso y no bloqueante de métricas anónimas hacia /api/analytics/track.
 */
export function registrarEventoPublico(datos: {
  tipo: TipoEventoPublico;
  productoId?: string | null;
  referencia?: string | null;
}): void {
  if (typeof window === "undefined") return;
  try {
    const payload = JSON.stringify(datos);
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/analytics/track", blob);
      return;
    }
    void fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    });
  } catch {
    // Nunca interrumpe la experiencia del cliente
  }
}
