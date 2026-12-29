"use client";

import { Contrast, Moon, RotateCcw, Sparkles, Sun, Type } from "lucide-react";
import { OPCIONES_ESCALA_FUENTE } from "../domain/preferences";
import { useAccesibilidad } from "./AccessibilityProvider";

/**
 * Controles individuales de accesibilidad separados del botón contenedor
 * para facilitar futuras opciones (ej. dislexia, guía de lectura, etc.).
 */
export function AccessibilityControls() {
  const {
    preferencias,
    cambiarTema,
    cambiarEscalaFuente,
    alternarAltoContraste,
    alternarReducirMovimiento,
    restablecer,
  } = useAccesibilidad();

  return (
    <div className="space-y-4">
      {/* 1. Modo Claro / Oscuro */}
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-oxy-body">
          Modo de pantalla
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => cambiarTema("claro")}
            className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
              preferencias.tema === "claro"
                ? "border-oxy-blue bg-oxy-blue text-white"
                : "border-stone-200 bg-white text-oxy-title hover:border-oxy-blue"
            }`}
          >
            <Sun className="h-4 w-4" />
            <span>Claro</span>
          </button>
          <button
            type="button"
            onClick={() => cambiarTema("oscuro")}
            className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
              preferencias.tema === "oscuro"
                ? "border-oxy-blue bg-oxy-blue text-white"
                : "border-stone-200 bg-white text-oxy-title hover:border-oxy-blue"
            }`}
          >
            <Moon className="h-4 w-4" />
            <span>Oscuro</span>
          </button>
        </div>
      </div>

      {/* 2. Tamaño de letra */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-oxy-body">
            <Type className="h-3.5 w-3.5 text-oxy-blue" />
            <span>Tamaño de letra</span>
          </p>
          <span className="text-xs font-semibold text-oxy-blue">
            {OPCIONES_ESCALA_FUENTE.find((o) => o.valor === preferencias.escalaFuente)?.porcentaje}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {OPCIONES_ESCALA_FUENTE.map((op) => {
            const activo = preferencias.escalaFuente === op.valor;
            return (
              <button
                key={op.valor}
                type="button"
                onClick={() => cambiarEscalaFuente(op.valor)}
                className={`cursor-pointer rounded-xl border py-2 text-xs font-semibold transition ${
                  activo
                    ? "border-oxy-blue bg-oxy-blue text-white"
                    : "border-stone-200 bg-white text-oxy-title hover:border-oxy-blue"
                }`}
              >
                {op.etiqueta}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Interruptores adicionales */}
      <div className="space-y-2 border-t border-stone-200 pt-3">
        <button
          type="button"
          onClick={alternarAltoContraste}
          className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-left transition hover:border-oxy-blue"
        >
          <span className="flex items-center gap-2 text-xs font-semibold text-oxy-title">
            <Contrast className="h-4 w-4 text-oxy-blue" />
            <span>Alto contraste</span>
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              preferencias.altoContraste
                ? "bg-emerald-600 text-white"
                : "bg-stone-200 text-stone-600"
            }`}
          >
            {preferencias.altoContraste ? "Sí" : "No"}
          </span>
        </button>

        <button
          type="button"
          onClick={alternarReducirMovimiento}
          className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-left transition hover:border-oxy-blue"
        >
          <span className="flex items-center gap-2 text-xs font-semibold text-oxy-title">
            <Sparkles className="h-4 w-4 text-violet-600" />
            <span>Reducir animaciones</span>
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              preferencias.reducirMovimiento
                ? "bg-emerald-600 text-white"
                : "bg-stone-200 text-stone-600"
            }`}
          >
            {preferencias.reducirMovimiento ? "Sí" : "No"}
          </span>
        </button>
      </div>

      {/* 4. Restablecer */}
      <button
        type="button"
        onClick={restablecer}
        className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-stone-200 py-2 text-xs font-semibold text-oxy-body transition hover:border-oxy-blue hover:text-oxy-blue"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>Restablecer opciones</span>
      </button>
    </div>
  );
}
