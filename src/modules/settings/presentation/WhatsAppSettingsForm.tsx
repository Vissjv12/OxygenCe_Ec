"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, MessageCircle, Plus, Save } from "lucide-react";
import type { ConfiguracionWhatsApp } from "../domain/entities";
import { accionGuardarWhatsApp, type EstadoAccionConfig } from "./actions";

const estadoInicial: EstadoAccionConfig = { exito: false, mensaje: "" };

const etiquetasInsertables = [
  { etiqueta: "Nombre del producto", token: "{producto}" },
  { etiqueta: "Presentación / Tamaño", token: "{presentacion}" },
  { etiqueta: "Precio", token: "{precio}" },
];

type CampoEnfocado = "numero" | "flotante" | "plantilla";

const explicaciones: Record<CampoEnfocado, { titulo: string; texto: string }> = {
  numero: {
    titulo: "Número de WhatsApp de Ventas",
    texto:
      "Todos los botones de tu página redirigirán automáticamente a este número en Ecuador. No requiere bots ni pagos adicionales.",
  },
  flotante: {
    titulo: "Botón Flotante de Asesoría",
    texto:
      "Cuando está Visible, aparece una burbuja verde en la esquina inferior derecha para que te escriban desde cualquier parte de la web.",
  },
  plantilla: {
    titulo: "Mensaje Automático Prellenado",
    texto:
      "Al elegir un producto, el WhatsApp del cliente se abre con este texto ya escrito y con el nombre, tamaño y precio reales del producto.",
  },
};

export function WhatsAppSettingsForm({ inicial }: { inicial: ConfiguracionWhatsApp }) {
  const [estado, formAction, guardando] = useActionState(accionGuardarWhatsApp, estadoInicial);
  const [numero, setNumero] = useState(inicial.numero);
  const [plantilla, setPlantilla] = useState(inicial.plantillaProducto);
  const [botonFlotante, setBotonFlotante] = useState(inicial.botonFlotante);
  const [enfocado, setEnfocado] = useState<CampoEnfocado>("plantilla");

  const insertarToken = (token: string) => {
    setEnfocado("plantilla");
    setPlantilla((actual) =>
      actual.endsWith(" ") || actual === "" ? `${actual}${token}` : `${actual} ${token}`
    );
  };

  const vistaPrevia = plantilla
    .replaceAll("{producto}", "Moisture Aqua Serum")
    .replaceAll("{presentacion}", "50ml / 1.69 fl.oz")
    .replaceAll("{precio}", "70.00");

  return (
    <form action={formAction} className="grid items-start gap-8 lg:grid-cols-12">
      {/* Izquierda: Listado limpio de opciones estilo consola */}
      <div className="space-y-4 lg:col-span-7">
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

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-100 bg-slate-50/90 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-oxy-blue">
            Canal de Contacto y Ventas
          </div>

          <div className="divide-y divide-slate-100">
            {/* Fila 1: Número */}
            <div
              onMouseEnter={() => setEnfocado("numero")}
              onFocus={() => setEnfocado("numero")}
              className={`border-l-3 px-5 py-4 transition-colors ${
                enfocado === "numero"
                  ? "border-l-oxy-blue bg-oxy-ice/45"
                  : "border-l-transparent bg-white"
              }`}
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <label htmlFor="numero" className="text-sm font-semibold text-oxy-title">
                  Número de WhatsApp (Ecuador)
                </label>
                <input
                  id="numero"
                  name="numero"
                  type="tel"
                  required
                  value={numero}
                  onChange={(e) => setNumero(e.target.value)}
                  placeholder="+593991234567"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-oxy-title outline-none focus:border-oxy-blue sm:w-60"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-oxy-body">
                Usa el código +593 sin el 0 inicial. Ejemplo: +593991234567.
              </p>
            </div>

            {/* Fila 2: Botón flotante con selector < Oculto | Visible > */}
            <div
              onMouseEnter={() => setEnfocado("flotante")}
              onClick={() => setEnfocado("flotante")}
              className={`flex items-center justify-between gap-4 border-l-3 px-5 py-4 transition-colors ${
                enfocado === "flotante"
                  ? "border-l-oxy-blue bg-oxy-ice/45"
                  : "border-l-transparent bg-white"
              }`}
            >
              <div>
                <p className="text-sm font-semibold text-oxy-title">
                  Botón flotante en la esquina
                </p>
                <p className="text-xs text-oxy-body">Visible en toda la página web</p>
              </div>

              <input type="hidden" name="botonFlotante" value={botonFlotante ? "on" : "off"} />
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setBotonFlotante((v) => !v)}
                  className="cursor-pointer rounded p-1 text-slate-400 hover:bg-white hover:text-oxy-blue"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setBotonFlotante((v) => !v)}
                  className="w-24 cursor-pointer text-center"
                >
                  <span
                    className={`block text-xs font-bold ${
                      botonFlotante ? "text-oxy-blue" : "text-slate-400"
                    }`}
                  >
                    {botonFlotante ? "Sí · Visible" : "No · Oculto"}
                  </span>
                  <div className="mt-1 flex justify-center gap-1">
                    <span
                      className={`h-1 w-7 rounded-full ${
                        !botonFlotante ? "bg-slate-400" : "bg-slate-200"
                      }`}
                    />
                    <span
                      className={`h-1 w-7 rounded-full ${
                        botonFlotante ? "bg-oxy-blue" : "bg-slate-200"
                      }`}
                    />
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setBotonFlotante((v) => !v)}
                  className="cursor-pointer rounded p-1 text-slate-400 hover:bg-white hover:text-oxy-blue"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Fila 3: Plantilla de mensaje */}
            <div
              onMouseEnter={() => setEnfocado("plantilla")}
              onFocus={() => setEnfocado("plantilla")}
              className={`space-y-3 border-l-3 px-5 py-4 transition-colors ${
                enfocado === "plantilla"
                  ? "border-l-oxy-blue bg-oxy-ice/45"
                  : "border-l-transparent bg-white"
              }`}
            >
              <label htmlFor="plantillaProducto" className="block text-sm font-semibold text-oxy-title">
                Mensaje automático al elegir un producto
              </label>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-oxy-body">Insertar dato automático:</span>
                {etiquetasInsertables.map((item) => (
                  <button
                    key={item.token}
                    type="button"
                    onClick={() => insertarToken(item.token)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-oxy-blue/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-oxy-blue transition hover:bg-oxy-blue hover:text-white"
                  >
                    <Plus className="h-3 w-3" />
                    <span>{item.etiqueta}</span>
                  </button>
                ))}
              </div>

              <textarea
                id="plantillaProducto"
                name="plantillaProducto"
                rows={4}
                required
                value={plantilla}
                onChange={(e) => setPlantilla(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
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
          <span>{guardando ? "Guardando..." : "Guardar cambios de WhatsApp"}</span>
        </button>
      </div>

      {/* Derecha (Sticky): Explicación dinámica + Vista previa en vivo */}
      <div className="space-y-4 lg:sticky lg:top-28 lg:col-span-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="min-h-[64px] space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-oxy-blue">
              {explicaciones[enfocado].titulo}
            </p>
            <p className="text-xs leading-relaxed text-oxy-body">
              {explicaciones[enfocado].texto}
            </p>
          </div>

          {/* Vista previa chat real */}
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <div className="flex items-center gap-2.5 bg-[#075e54] px-4 py-2.5 text-white">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15">
                <MessageCircle className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold">OxygenCeuticals Ecuador</p>
                <p className="truncate text-[10px] text-white/80">{numero || "Sin número"}</p>
              </div>
            </div>

            <div className="bg-[#e5ddd5] p-4 space-y-3">
              <div className="ml-auto max-w-[92%] rounded-2xl rounded-tr-sm bg-[#dcf8c6] p-3 text-xs text-slate-800 shadow-xs">
                <p className="whitespace-pre-wrap leading-relaxed">{vistaPrevia}</p>
                <p className="mt-1 text-right text-[10px] text-slate-500">Ahora ✓✓</p>
              </div>
            </div>
          </div>

          {/* Vista previa del botón flotante */}
          <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
            <span className="text-xs font-medium text-oxy-title">Botón flotante en la web</span>
            {botonFlotante ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-whatsapp px-3 py-1 text-[11px] font-semibold text-white shadow-xs">
                <MessageCircle className="h-3.5 w-3.5" />
                <span>¿Te asesoramos?</span>
              </span>
            ) : (
              <span className="text-xs text-slate-400">Oculto</span>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
