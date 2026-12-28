"use client";

import { useActionState } from "react";
import { CheckCircle2, Globe, Megaphone, Phone, Save } from "lucide-react";
import type { ConfiguracionRedesContacto } from "../domain/entities";
import { accionGuardarRedesContacto, type EstadoAccionConfig } from "./actions";

const estadoInicial: EstadoAccionConfig = { exito: false, mensaje: "" };

export function ContactSettingsForm({ inicial }: { inicial: ConfiguracionRedesContacto }) {
  const [estado, formAction, guardando] = useActionState(
    accionGuardarRedesContacto,
    estadoInicial
  );

  return (
    <form action={formAction} className="space-y-6">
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

      {/* Bloque 1: Aviso superior y frase de marca */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-oxy-blue">
          <Megaphone className="h-5 w-5" />
          <h2 className="text-base font-bold text-oxy-title">Aviso superior y frase principal</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="anuncioTexto" className="block text-sm font-medium text-oxy-title">
              Texto de la barra azul superior
            </label>
            <input
              id="anuncioTexto"
              name="anuncioTexto"
              type="text"
              defaultValue={inicial.anuncioTexto}
              placeholder="Ej. Envíos a todo el Ecuador · Asesoría por WhatsApp"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue focus:ring-2 focus:ring-oxy-blue/15"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="marcaTagline" className="block text-sm font-medium text-oxy-title">
              Texto debajo del logo
            </label>
            <input
              id="marcaTagline"
              name="marcaTagline"
              type="text"
              defaultValue={inicial.marcaTagline}
              placeholder="breathe life into your skin · Ecuador"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue focus:ring-2 focus:ring-oxy-blue/15"
            />
          </div>
        </div>
      </div>

      {/* Bloque 2: Redes sociales redireccionadas */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-oxy-blue">
          <Globe className="h-5 w-5" />
          <div>
            <h2 className="text-base font-bold text-oxy-title">Iconos de Redes Sociales</h2>
            <p className="text-xs text-oxy-body">
              Pega el enlace completo (con https://). Si dejas una red vacía, ese icono no aparecerá
              en tu página.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="instagram" className="block text-sm font-medium text-oxy-title">
              Instagram
            </label>
            <input
              id="instagram"
              name="instagram"
              type="url"
              defaultValue={inicial.instagram}
              placeholder="https://instagram.com/tu-cuenta"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue focus:ring-2 focus:ring-oxy-blue/15"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="facebook" className="block text-sm font-medium text-oxy-title">
              Facebook
            </label>
            <input
              id="facebook"
              name="facebook"
              type="url"
              defaultValue={inicial.facebook}
              placeholder="https://facebook.com/tu-pagina"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue focus:ring-2 focus:ring-oxy-blue/15"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="tiktok" className="block text-sm font-medium text-oxy-title">
              TikTok
            </label>
            <input
              id="tiktok"
              name="tiktok"
              type="url"
              defaultValue={inicial.tiktok}
              placeholder="https://tiktok.com/@tu-cuenta"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue focus:ring-2 focus:ring-oxy-blue/15"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="youtube" className="block text-sm font-medium text-oxy-title">
              YouTube
            </label>
            <input
              id="youtube"
              name="youtube"
              type="url"
              defaultValue={inicial.youtube}
              placeholder="https://youtube.com/@tu-canal"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue focus:ring-2 focus:ring-oxy-blue/15"
            />
          </div>
        </div>
      </div>

      {/* Bloque 3: Datos de contacto Ecuador */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-oxy-blue">
          <Phone className="h-5 w-5" />
          <h2 className="text-base font-bold text-oxy-title">Datos de contacto en Ecuador</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-1.5">
            <label htmlFor="ubicacion" className="block text-sm font-medium text-oxy-title">
              Ciudad / Cobertura de envíos
            </label>
            <input
              id="ubicacion"
              name="ubicacion"
              type="text"
              defaultValue={inicial.ubicacion}
              placeholder="Quito, Ecuador · Envíos a todo el país"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue focus:ring-2 focus:ring-oxy-blue/15"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="correo" className="block text-sm font-medium text-oxy-title">
              Correo de atención
            </label>
            <input
              id="correo"
              name="correo"
              type="email"
              defaultValue={inicial.correo}
              placeholder="ventas@tu-dominio.com"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue focus:ring-2 focus:ring-oxy-blue/15"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="horario" className="block text-sm font-medium text-oxy-title">
              Horario de atención
            </label>
            <input
              id="horario"
              name="horario"
              type="text"
              defaultValue={inicial.horario}
              placeholder="Lunes a Sábado · 9:00 a 18:00"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue focus:ring-2 focus:ring-oxy-blue/15"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={guardando}
        className="inline-flex cursor-pointer items-center gap-2 rounded-[25px] bg-oxy-blue px-7 py-3 text-sm font-semibold text-white transition hover:bg-oxy-blue-dark disabled:opacity-60"
      >
        <Save className="h-4 w-4" />
        <span>{guardando ? "Guardando..." : "Guardar mis redes y contacto"}</span>
      </button>
    </form>
  );
}
