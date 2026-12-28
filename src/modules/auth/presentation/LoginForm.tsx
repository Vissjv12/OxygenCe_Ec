"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { accionIniciarSesion, type EstadoAccionAuth } from "./actions";

const estadoInicial: EstadoAccionAuth = {
  exito: false,
  mensaje: "",
};

export function LoginForm() {
  const [estado, formAction, cargando] = useActionState(accionIniciarSesion, estadoInicial);
  const [verClave, setVerClave] = useState(false);

  return (
    <form action={formAction} className="space-y-5">
      {estado.mensaje && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {estado.mensaje}
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="correo" className="block text-sm font-medium text-oxy-title">
          Correo electrónico
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-oxy-body" />
          <input
            id="correo"
            name="correo"
            type="email"
            required
            autoComplete="email"
            placeholder="tu-correo@oxygenceuticals-ec.com"
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-oxy-title outline-none transition focus:border-oxy-blue focus:ring-2 focus:ring-oxy-blue/15"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contrasena" className="block text-sm font-medium text-oxy-title">
          Contraseña
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-oxy-body" />
          <input
            id="contrasena"
            name="contrasena"
            type={verClave ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="Ingresa tu contraseña"
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-11 text-sm text-oxy-title outline-none transition focus:border-oxy-blue focus:ring-2 focus:ring-oxy-blue/15"
          />
          <button
            type="button"
            onClick={() => setVerClave((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-oxy-body hover:text-oxy-blue"
            aria-label={verClave ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            {verClave ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={cargando}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[25px] bg-oxy-blue px-6 py-3 text-sm font-semibold text-white transition hover:bg-oxy-blue-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        <ShieldCheck className="h-4 w-4" />
        <span>{cargando ? "Verificando acceso..." : "Entrar a mi panel"}</span>
      </button>
    </form>
  );
}
