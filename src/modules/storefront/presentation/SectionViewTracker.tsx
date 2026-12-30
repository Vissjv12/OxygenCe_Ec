"use client";

import { useEffect } from "react";
import { registrarEventoPublico } from "@/core/analytics/track-client";

interface SectionViewTrackerProps {
  seccion: string;
}

/**
 * Registra anónimamente el ingreso a una sección o colección de la web pública.
 */
export function SectionViewTracker({ seccion }: SectionViewTrackerProps) {
  useEffect(() => {
    if (!seccion.trim()) return;
    registrarEventoPublico({
      tipo: "visita_seccion",
      referencia: seccion.trim(),
    });
  }, [seccion]);

  return null;
}
