"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  PREFERENCIAS_POR_DEFECTO,
  type EscalaFuente,
  type PreferenciasAccesibilidad,
  type TemaVisual,
} from "../domain/preferences";
import {
  aplicarPreferenciasAlDocumento,
  cargarPreferenciasAccesibilidad,
  guardarPreferenciasAccesibilidad,
} from "../infrastructure/storage";

interface ContextoAccesibilidadValor {
  preferencias: PreferenciasAccesibilidad;
  cambiarTema: (tema: TemaVisual) => void;
  cambiarEscalaFuente: (escala: EscalaFuente) => void;
  alternarAltoContraste: () => void;
  alternarReducirMovimiento: () => void;
  restablecer: () => void;
}

const ContextoAccesibilidad = createContext<ContextoAccesibilidadValor | null>(null);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [preferencias, setPreferencias] =
    useState<PreferenciasAccesibilidad>(PREFERENCIAS_POR_DEFECTO);

  // Carga preferencias guardadas del navegador tras hidratación sin mismatch SSR
  useEffect(() => {
    const guardadas = cargarPreferenciasAccesibilidad();
    aplicarPreferenciasAlDocumento(guardadas);
    const id = window.requestAnimationFrame(() => {
      setPreferencias(guardadas);
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const actualizar = useCallback(
    (transformador: (prev: PreferenciasAccesibilidad) => PreferenciasAccesibilidad) => {
      setPreferencias((prev) => {
        const siguientes = transformador(prev);
        aplicarPreferenciasAlDocumento(siguientes);
        guardarPreferenciasAccesibilidad(siguientes);
        return siguientes;
      });
    },
    []
  );

  const cambiarTema = useCallback(
    (tema: TemaVisual) => actualizar((prev) => ({ ...prev, tema })),
    [actualizar]
  );

  const cambiarEscalaFuente = useCallback(
    (escalaFuente: EscalaFuente) => actualizar((prev) => ({ ...prev, escalaFuente })),
    [actualizar]
  );

  const alternarAltoContraste = useCallback(
    () => actualizar((prev) => ({ ...prev, altoContraste: !prev.altoContraste })),
    [actualizar]
  );

  const alternarReducirMovimiento = useCallback(
    () => actualizar((prev) => ({ ...prev, reducirMovimiento: !prev.reducirMovimiento })),
    [actualizar]
  );

  const restablecer = useCallback(
    () => actualizar(() => PREFERENCIAS_POR_DEFECTO),
    [actualizar]
  );

  return (
    <ContextoAccesibilidad.Provider
      value={{
        preferencias,
        cambiarTema,
        cambiarEscalaFuente,
        alternarAltoContraste,
        alternarReducirMovimiento,
        restablecer,
      }}
    >
      {children}
    </ContextoAccesibilidad.Provider>
  );
}

export function useAccesibilidad(): ContextoAccesibilidadValor {
  const ctx = useContext(ContextoAccesibilidad);
  if (!ctx) {
    throw new Error("useAccesibilidad debe usarse dentro de AccessibilityProvider.");
  }
  return ctx;
}
