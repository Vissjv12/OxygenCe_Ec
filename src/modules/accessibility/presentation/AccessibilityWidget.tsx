"use client";

import { useEffect, useState } from "react";
import { Accessibility, X } from "lucide-react";
import { AccessibilityControls } from "./AccessibilityControls";

/**
 * Botón flotante de accesibilidad ubicado en la esquina inferior izquierda
 * (sin interferir con el botón de WhatsApp en la esquina inferior derecha).
 */
export function AccessibilityWidget() {
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    if (!abierto) return;
    const manejarTecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAbierto(false);
    };
    window.addEventListener("keydown", manejarTecla);
    return () => window.removeEventListener("keydown", manejarTecla);
  }, [abierto]);

  return (
    <div className="fixed bottom-5 left-5 z-50">
      {abierto && (
        <div
          role="dialog"
          aria-label="Opciones de accesibilidad"
          className="mb-3 w-72 max-w-[calc(100vw-2.5rem)] rounded-2xl border border-stone-200 bg-white p-5 shadow-2xl"
        >
          <div className="mb-4 flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-oxy-blue text-white">
                <Accessibility className="h-4 w-4" />
              </span>
              <h2 className="text-sm font-bold text-oxy-title">Accesibilidad</h2>
            </div>
            <button
              type="button"
              onClick={() => setAbierto(false)}
              aria-label="Cerrar panel de accesibilidad"
              className="cursor-pointer rounded-full p-1 text-oxy-body hover:bg-stone-100 hover:text-oxy-title"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <AccessibilityControls />
        </div>
      )}

      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        aria-label="Abrir opciones de accesibilidad"
        title="Opciones de accesibilidad (modo oscuro y tamaño de letra)"
        className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-oxy-blue text-white shadow-lg transition hover:scale-105 hover:bg-oxy-blue-dark"
      >
        {abierto ? <X className="h-5 w-5" /> : <Accessibility className="h-5 w-5" />}
      </button>
    </div>
  );
}
