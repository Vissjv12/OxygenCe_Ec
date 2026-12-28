"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, MessageCircle, Save } from "lucide-react";
import type { ConfiguracionRedesContacto } from "../domain/entities";
import { accionGuardarRedesContacto, type EstadoAccionConfig } from "./actions";

const estadoInicial: EstadoAccionConfig = { exito: false, mensaje: "" };

type CampoRedContacto =
  | "anuncio"
  | "marca"
  | "redes"
  | "contacto";

const infoCampos: Record<CampoRedContacto, { titulo: string; texto: string }> = {
  anuncio: {
    titulo: "Barra Azul Superior",
    texto:
      "Mensaje breve visible en la parte más alta de toda la página. Ideal para comunicar envíos nacionales o atención directa.",
  },
  marca: {
    titulo: "Frase debajo del Logo",
    texto:
      "Acompaña el logotipo de OxygenCeuticals en el encabezado para mostrar claramente tu presencia en Ecuador.",
  },
  redes: {
    titulo: "Iconos de Redes Redireccionados",
    texto:
      "Todos los botones sociales del pie de página apuntarán a tus cuentas oficiales. Si dejas un campo vacío, ese icono se oculta solo.",
  },
  contacto: {
    titulo: "Bloque de Contacto Ecuador",
    texto:
      "Reemplaza la oficina de EE. UU. por tu ciudad, correo y horario de atención en Ecuador.",
  },
};

export function ContactSettingsForm({ inicial }: { inicial: ConfiguracionRedesContacto }) {
  const [estado, formAction, guardando] = useActionState(
    accionGuardarRedesContacto,
    estadoInicial
  );
  const [enfocado, setEnfocado] = useState<CampoRedContacto>("anuncio");

  const [anuncioTexto, setAnuncioTexto] = useState(inicial.anuncioTexto);
  const [marcaTagline, setMarcaTagline] = useState(inicial.marcaTagline);
  const [ubicacion, setUbicacion] = useState(inicial.ubicacion);
  const [correo, setCorreo] = useState(inicial.correo);
  const [horario, setHorario] = useState(inicial.horario);
  const [instagram, setInstagram] = useState(inicial.instagram);
  const [facebook, setFacebook] = useState(inicial.facebook);
  const [tiktok, setTiktok] = useState(inicial.tiktok);
  const [youtube, setYoutube] = useState(inicial.youtube);

  const redesConectadas = [
    { nombre: "Instagram", valor: instagram },
    { nombre: "Facebook", valor: facebook },
    { nombre: "TikTok", valor: tiktok },
    { nombre: "YouTube", valor: youtube },
  ].filter((r) => r.valor.trim().startsWith("https://"));

  return (
    <form action={formAction} className="grid items-start gap-8 lg:grid-cols-12">
      {/* Izquierda: Opciones agrupadas limpias */}
      <div className="space-y-5 lg:col-span-7">
        {estado.mensaje && (
          <div
            role="alert"
            className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
              estado.exito
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {estado.exito && <CheckCircle2 className="h-4 w-4 shrink-0" />}
            <span>{estado.mensaje}</span>
          </div>
        )}

        {/* Grupo 1: Encabezado y Marca */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-100 bg-slate-50/90 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-oxy-blue">
            Encabezado y Marca
          </div>
          <div className="divide-y divide-slate-100">
            <div
              onMouseEnter={() => setEnfocado("anuncio")}
              onFocus={() => setEnfocado("anuncio")}
              className={`border-l-3 px-5 py-3.5 transition-colors ${
                enfocado === "anuncio"
                  ? "border-l-oxy-blue bg-oxy-ice/45"
                  : "border-l-transparent bg-white"
              }`}
            >
              <label htmlFor="anuncioTexto" className="block text-xs font-semibold text-oxy-title mb-1.5">
                Texto de la barra azul superior
              </label>
              <input
                id="anuncioTexto"
                name="anuncioTexto"
                type="text"
                value={anuncioTexto}
                onChange={(e) => setAnuncioTexto(e.target.value)}
                placeholder="Envíos a todo el Ecuador · Asesoría por WhatsApp"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-oxy-title outline-none focus:border-oxy-blue"
              />
            </div>

            <div
              onMouseEnter={() => setEnfocado("marca")}
              onFocus={() => setEnfocado("marca")}
              className={`border-l-3 px-5 py-3.5 transition-colors ${
                enfocado === "marca"
                  ? "border-l-oxy-blue bg-oxy-ice/45"
                  : "border-l-transparent bg-white"
              }`}
            >
              <label htmlFor="marcaTagline" className="block text-xs font-semibold text-oxy-title mb-1.5">
                Frase debajo del logo
              </label>
              <input
                id="marcaTagline"
                name="marcaTagline"
                type="text"
                value={marcaTagline}
                onChange={(e) => setMarcaTagline(e.target.value)}
                placeholder="breathe life into your skin · Ecuador"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-oxy-title outline-none focus:border-oxy-blue"
              />
            </div>
          </div>
        </div>

        {/* Grupo 2: Redes Sociales */}
        <div
          onMouseEnter={() => setEnfocado("redes")}
          onFocus={() => setEnfocado("redes")}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
        >
          <div className="border-b border-slate-100 bg-slate-50/90 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-oxy-blue">
            Iconos de Redes Sociales (https://...)
          </div>
          <div className="divide-y divide-slate-100">
            {[
              { id: "instagram", label: "Instagram", val: instagram, set: setInstagram, ph: "https://instagram.com/tu-cuenta" },
              { id: "facebook", label: "Facebook", val: facebook, set: setFacebook, ph: "https://facebook.com/tu-pagina" },
              { id: "tiktok", label: "TikTok", val: tiktok, set: setTiktok, ph: "https://tiktok.com/@tu-cuenta" },
              { id: "youtube", label: "YouTube", val: youtube, set: setYoutube, ph: "https://youtube.com/@tu-canal" },
            ].map((r) => (
              <div
                key={r.id}
                className={`flex flex-col gap-1.5 border-l-3 px-5 py-3 sm:flex-row sm:items-center sm:justify-between ${
                  enfocado === "redes"
                    ? "border-l-oxy-blue bg-oxy-ice/35"
                    : "border-l-transparent bg-white"
                }`}
              >
                <label htmlFor={r.id} className="text-sm font-medium text-oxy-title">
                  {r.label}
                </label>
                <input
                  id={r.id}
                  name={r.id}
                  type="url"
                  value={r.val}
                  onChange={(e) => r.set(e.target.value)}
                  placeholder={r.ph}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-oxy-title outline-none focus:border-oxy-blue sm:w-72"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Grupo 3: Contacto Ecuador */}
        <div
          onMouseEnter={() => setEnfocado("contacto")}
          onFocus={() => setEnfocado("contacto")}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
        >
          <div className="border-b border-slate-100 bg-slate-50/90 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-oxy-blue">
            Datos de Contacto en Ecuador
          </div>
          <div className="divide-y divide-slate-100">
            <div
              className={`flex flex-col gap-1.5 border-l-3 px-5 py-3 sm:flex-row sm:items-center sm:justify-between ${
                enfocado === "contacto"
                  ? "border-l-oxy-blue bg-oxy-ice/35"
                  : "border-l-transparent bg-white"
              }`}
            >
              <label htmlFor="ubicacion" className="text-sm font-medium text-oxy-title">
                Ciudad y envíos
              </label>
              <input
                id="ubicacion"
                name="ubicacion"
                type="text"
                value={ubicacion}
                onChange={(e) => setUbicacion(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-oxy-title outline-none focus:border-oxy-blue sm:w-72"
              />
            </div>
            <div
              className={`flex flex-col gap-1.5 border-l-3 px-5 py-3 sm:flex-row sm:items-center sm:justify-between ${
                enfocado === "contacto"
                  ? "border-l-oxy-blue bg-oxy-ice/35"
                  : "border-l-transparent bg-white"
              }`}
            >
              <label htmlFor="correo" className="text-sm font-medium text-oxy-title">
                Correo electrónico
              </label>
              <input
                id="correo"
                name="correo"
                type="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-oxy-title outline-none focus:border-oxy-blue sm:w-72"
              />
            </div>
            <div
              className={`flex flex-col gap-1.5 border-l-3 px-5 py-3 sm:flex-row sm:items-center sm:justify-between ${
                enfocado === "contacto"
                  ? "border-l-oxy-blue bg-oxy-ice/35"
                  : "border-l-transparent bg-white"
              }`}
            >
              <label htmlFor="horario" className="text-sm font-medium text-oxy-title">
                Horario de atención
              </label>
              <input
                id="horario"
                name="horario"
                type="text"
                value={horario}
                onChange={(e) => setHorario(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-oxy-title outline-none focus:border-oxy-blue sm:w-72"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={guardando}
          className="inline-flex cursor-pointer items-center gap-2 rounded-[25px] bg-oxy-blue px-7 py-2.5 text-sm font-semibold text-white transition hover:bg-oxy-blue-dark disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{guardando ? "Guardando..." : "Guardar mis redes y contacto"}</span>
        </button>
      </div>

      {/* Derecha (Sticky): Explicación dinámica + Vista previa en vivo de Header y Footer */}
      <div className="space-y-4 lg:sticky lg:top-28 lg:col-span-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="min-h-[64px] space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-oxy-blue">
              {infoCampos[enfocado].titulo}
            </p>
            <p className="text-xs leading-relaxed text-oxy-body">
              {infoCampos[enfocado].texto}
            </p>
          </div>

          {/* Vista previa Header */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div
              className={`bg-oxy-blue px-3 py-1.5 text-center text-[10px] text-white transition ${
                enfocado === "anuncio" ? "ring-2 ring-inset ring-amber-300" : ""
              }`}
            >
              {anuncioTexto || "Barra superior vacía"}
            </div>
            <div
              className={`px-4 py-3 text-center transition ${
                enfocado === "marca" ? "bg-oxy-ice/60" : "bg-white"
              }`}
            >
              <p className="text-sm font-bold text-oxy-blue">OxygenCeuticals</p>
              <p className="text-[10px] tracking-widest text-oxy-body">
                {marcaTagline || "breathe life into your skin"}
              </p>
            </div>
          </div>

          {/* Vista previa Footer Ecuador */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-oxy-ice p-4 space-y-3">
            <div
              className={`flex flex-wrap items-center gap-1.5 rounded-lg p-1.5 transition ${
                enfocado === "redes" ? "bg-white/90 ring-1 ring-oxy-blue/40" : ""
              }`}
            >
              {redesConectadas.map((r) => (
                <span
                  key={r.nombre}
                  className="rounded-full border border-oxy-blue/25 bg-white px-2.5 py-0.5 text-[10px] font-semibold text-oxy-title"
                >
                  {r.nombre}
                </span>
              ))}
              <span className="inline-flex items-center gap-1 rounded-full bg-oxy-blue px-2.5 py-0.5 text-[10px] font-semibold text-white">
                <MessageCircle className="h-2.5 w-2.5 text-whatsapp" />
                WhatsApp
              </span>
            </div>

            <div
              className={`space-y-1 rounded-lg p-2 text-[11px] text-oxy-body transition ${
                enfocado === "contacto" ? "bg-white/90 ring-1 ring-oxy-blue/40" : ""
              }`}
            >
              <p className="font-bold text-oxy-blue uppercase text-[10px]">
                Contáctanos — Ecuador
              </p>
              <p className="text-oxy-title">{ubicacion || "Sin ubicación"}</p>
              <p>{correo || "Sin correo"}</p>
              <p className="text-[10px]">{horario || "Sin horario"}</p>
            </div>
          </div>

          {/* Barra de canales conectados */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-oxy-title">Redes sociales conectadas</span>
              <span className="font-bold text-oxy-blue">{redesConectadas.length} / 4</span>
            </div>
            <div className="flex gap-1">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={`h-2 flex-1 rounded-full ${
                    i < redesConectadas.length ? "bg-oxy-blue" : "bg-slate-200"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
