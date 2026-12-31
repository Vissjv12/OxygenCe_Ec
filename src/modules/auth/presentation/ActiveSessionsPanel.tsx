"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Laptop, LogOut, ShieldAlert, Smartphone } from "lucide-react";
import type {
  EventoSeguridadResumen,
  SesionActivaResumen,
} from "../domain/entities";
import { accionCerrarOtrasSesiones } from "./actions";

interface ActiveSessionsPanelProps {
  sesionActualId: string;
  sesionesActivas: SesionActivaResumen[];
  eventosRecientes: EventoSeguridadResumen[];
}

function describirDispositivo(agente: string | null): { etiqueta: string; esMovil: boolean } {
  const ua = (agente ?? "").toLowerCase();
  const esMovil = /mobile|android|iphone|ipad/.test(ua);
  const navegador = ua.includes("edg/")
    ? "Microsoft Edge"
    : ua.includes("chrome")
      ? "Google Chrome"
      : ua.includes("firefox")
        ? "Mozilla Firefox"
        : ua.includes("safari")
          ? "Safari"
          : "Navegador web";
  const sistema = ua.includes("windows")
    ? "Windows"
    : ua.includes("android")
      ? "Android"
      : ua.includes("iphone") || ua.includes("ipad")
        ? "iPhone / iPad"
        : ua.includes("mac")
          ? "Mac"
          : ua.includes("linux")
            ? "Linux"
            : "Equipo";
  return { etiqueta: `${navegador} en ${sistema}`, esMovil };
}

function traducirEvento(accion: string): { texto: string; alerta: boolean } {
  switch (accion) {
    case "LOGIN_EXITOSO":
      return { texto: "Inicio de sesión exitoso", alerta: false };
    case "LOGIN_FALLIDO":
      return { texto: "Intento de contraseña incorrecta", alerta: true };
    case "CUENTA_BLOQUEADA_FUERZA_BRUTA":
      return { texto: "Cuenta bloqueada 15 min por seguridad", alerta: true };
    case "LOGOUT":
      return { texto: "Cierre de sesión manual", alerta: false };
    case "CAMBIO_CONTRASENA":
      return { texto: "Contraseña actualizada", alerta: false };
    case "REVOCAR_OTRAS_SESIONES":
      return { texto: "Se cerraron otras sesiones abiertas", alerta: false };
    default:
      return { texto: "Evento de seguridad registrado", alerta: false };
  }
}

function formatearFecha(fecha: Date): string {
  return new Intl.DateTimeFormat("es-EC", {
    timeZone: "America/Guayaquil",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(fecha));
}

export function ActiveSessionsPanel({
  sesionActualId,
  sesionesActivas,
  eventosRecientes,
}: ActiveSessionsPanelProps) {
  const [pendiente, iniciarTransicion] = useTransition();
  const [mensaje, setMensaje] = useState<string | null>(null);

  const otrasSesiones = sesionesActivas.filter((s) => s.id !== sesionActualId).length;

  const manejarCerrarOtras = () => {
    setMensaje(null);
    iniciarTransicion(async () => {
      const res = await accionCerrarOtrasSesiones();
      setMensaje(res.mensaje);
    });
  };

  return (
    <div className="space-y-6">
      {/* Sesiones / Dispositivos activos */}
      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 bg-stone-50/90 px-6 py-3">
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-oxy-blue">
            Sesiones Abiertas ({sesionesActivas.length})
          </span>
          {otrasSesiones > 0 && (
            <button
              type="button"
              disabled={pendiente}
              onClick={manejarCerrarOtras}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{pendiente ? "Cerrando..." : `Cerrar otras sesiones (${otrasSesiones})`}</span>
            </button>
          )}
        </div>

        <div className="divide-y divide-stone-100 p-4">
          {mensaje && (
            <div className="mb-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{mensaje}</span>
            </div>
          )}

          {sesionesActivas.map((ses) => {
            const esActual = ses.id === sesionActualId;
            const { etiqueta, esMovil } = describirDispositivo(ses.agenteUsuario);
            return (
              <div
                key={ses.id}
                className="flex flex-wrap items-center justify-between gap-3 px-2 py-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full ${
                      esActual ? "bg-oxy-ice text-oxy-blue" : "bg-stone-100 text-stone-500"
                    }`}
                  >
                    {esMovil ? <Smartphone className="h-4 w-4" /> : <Laptop className="h-4 w-4" />}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-oxy-title">{etiqueta}</p>
                      {esActual && (
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                          Este equipo
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-oxy-body">
                      Última actividad: {formatearFecha(ses.ultimaActividadEn)} · Inicio:{" "}
                      {formatearFecha(ses.creadoEn)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Registro reciente de accesos */}
      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
        <div className="border-b border-stone-100 bg-stone-50/90 px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-oxy-blue">
          Actividad de Acceso Reciente
        </div>
        <div className="divide-y divide-stone-100 px-6 py-2">
          {eventosRecientes.length === 0 ? (
            <p className="py-4 text-xs text-oxy-body">Sin registros recientes.</p>
          ) : (
            eventosRecientes.map((ev) => {
              const info = traducirEvento(ev.accion);
              return (
                <div key={ev.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                  <div className="flex items-center gap-2">
                    {info.alerta ? (
                      <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    )}
                    <span className="font-medium text-oxy-title">{info.texto}</span>
                  </div>
                  <span className="shrink-0 text-oxy-body">{formatearFecha(ev.creadoEn)}</span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
