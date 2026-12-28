"use client";

import { useActionState } from "react";
import { CheckCircle2, Lock } from "lucide-react";
import { accionCambiarContrasena, type EstadoAccionAuth } from "./actions";

const estadoInicial: EstadoAccionAuth = { exito: false, mensaje: "" };

export function ChangePasswordForm() {
  const [estado, formAction, cargando] = useActionState(accionCambiarContrasena, estadoInicial);

  return (
    <form action={formAction} className="space-y-4">
      {estado.mensaje && (
        <div
          role="alert"
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            estado.exito
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {estado.exito && <CheckCircle2 className="h-4 w-4 shrink-0" />}
          <span>{estado.mensaje}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="contrasenaActual" className="block text-sm font-medium text-oxy-title">
          Contraseña actual
        </label>
        <input
          id="contrasenaActual"
          name="contrasenaActual"
          type="password"
          required
          autoComplete="current-password"
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue focus:ring-2 focus:ring-oxy-blue/15"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contrasenaNueva" className="block text-sm font-medium text-oxy-title">
          Nueva contraseña (mínimo 12 caracteres)
        </label>
        <input
          id="contrasenaNueva"
          name="contrasenaNueva"
          type="password"
          required
          minLength={12}
          autoComplete="new-password"
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue focus:ring-2 focus:ring-oxy-blue/15"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="confirmarContrasena" className="block text-sm font-medium text-oxy-title">
          Repite la nueva contraseña
        </label>
        <input
          id="confirmarContrasena"
          name="confirmarContrasena"
          type="password"
          required
          minLength={12}
          autoComplete="new-password"
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue focus:ring-2 focus:ring-oxy-blue/15"
        />
      </div>

      <button
        type="submit"
        disabled={cargando}
        className="inline-flex cursor-pointer items-center gap-2 rounded-[25px] bg-oxy-blue px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-oxy-blue-dark disabled:opacity-60"
      >
        <Lock className="h-4 w-4" />
        <span>{cargando ? "Guardando..." : "Guardar nueva contraseña"}</span>
      </button>
    </form>
  );
}
