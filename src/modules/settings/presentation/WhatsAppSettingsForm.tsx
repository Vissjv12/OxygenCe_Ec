"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, MessageCircle, Plus, Save } from "lucide-react";
import type { ConfiguracionWhatsApp } from "../domain/entities";
import { accionGuardarWhatsApp, type EstadoAccionConfig } from "./actions";

const estadoInicial: EstadoAccionConfig = { exito: false, mensaje: "" };

const etiquetasInsertables = [
  { etiqueta: "Nombre del producto", token: "{producto}" },
  { etiqueta: "Presentación / Tamaño", token: "{presentacion}" },
  { etiqueta: "Precio", token: "{precio}" },
];

export function WhatsAppSettingsForm({ inicial }: { inicial: ConfiguracionWhatsApp }) {
  const [estado, formAction, guardando] = useActionState(accionGuardarWhatsApp, estadoInicial);
  const [numero, setNumero] = useState(inicial.numero);
  const [plantilla, setPlantilla] = useState(inicial.plantillaProducto);
  const [botonFlotante, setBotonFlotante] = useState(inicial.botonFlotante);

  const insertarToken = (token: string) => {
    setPlantilla((actual) => (actual.endsWith(" ") || actual === "" ? `${actual}${token}` : `${actual} ${token}`));
  };

  const vistaPrevia = plantilla
    .replaceAll("{producto}", "Moisture Aqua Serum")
    .replaceAll("{presentacion}", "50ml / 1.69 fl.oz")
    .replaceAll("{precio}", "70.00");

  return (
    <form action={formAction} className="grid gap-6 lg:grid-cols-5">
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-3">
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
          <label htmlFor="numero" className="block text-sm font-semibold text-oxy-title">
            Número de WhatsApp de ventas (Ecuador)
          </label>
          <input
            id="numero"
            name="numero"
            type="tel"
            required
            value={numero}
            onChange={(e) => setNumero(e.target.value)}
            placeholder="+593991234567"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-oxy-title outline-none focus:border-oxy-blue focus:ring-2 focus:ring-oxy-blue/15"
          />
          <p className="text-xs text-oxy-body">
            Escríbelo con el código de país (+593) y sin el 0 inicial. Ejemplo: +593991234567.
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="plantillaProducto" className="block text-sm font-semibold text-oxy-title">
            Mensaje automático cuando un cliente pregunta por un producto
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-oxy-body">Insertar dato automático:</span>
            {etiquetasInsertables.map((item) => (
              <button
                key={item.token}
                type="button"
                onClick={() => insertarToken(item.token)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-oxy-blue/30 bg-oxy-ice px-3 py-1 text-xs font-semibold text-oxy-blue transition hover:bg-oxy-blue hover:text-white"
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
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-oxy-title outline-none focus:border-oxy-blue focus:ring-2 focus:ring-oxy-blue/15"
          />
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5">
          <div>
            <p className="text-sm font-semibold text-oxy-title">
              Mostrar botón flotante de WhatsApp
            </p>
            <p className="text-xs text-oxy-body">
              Aparece en la esquina inferior derecha para que te escriban desde cualquier parte.
            </p>
          </div>
          <input
            type="checkbox"
            name="botonFlotante"
            checked={botonFlotante}
            onChange={(e) => setBotonFlotante(e.target.checked)}
            className="h-5 w-5 accent-oxy-blue"
          />
        </label>

        <button
          type="submit"
          disabled={guardando}
          className="inline-flex cursor-pointer items-center gap-2 rounded-[25px] bg-oxy-blue px-7 py-3 text-sm font-semibold text-white transition hover:bg-oxy-blue-dark disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{guardando ? "Guardando cambios..." : "Guardar configuración de WhatsApp"}</span>
        </button>
      </div>

      {/* Vista previa visual estilo chat de WhatsApp */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500 text-white">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-oxy-title">Así te llegará el mensaje</h2>
            <p className="text-xs text-oxy-body">Destino: {numero || "Sin número"}</p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#e5ddd5] p-4 space-y-3">
          <div className="ml-auto max-w-[92%] rounded-2xl rounded-tr-sm bg-[#dcf8c6] p-3.5 text-sm text-slate-800 shadow-xs">
            <p className="whitespace-pre-wrap leading-relaxed">{vistaPrevia}</p>
            <p className="mt-1.5 text-right text-[11px] text-slate-500">Ahora ✓✓</p>
          </div>
        </div>

        <p className="text-xs text-oxy-body leading-relaxed">
          Cuando un cliente haga clic en <strong>Consultar / Pedir por WhatsApp</strong> en
          cualquier producto, se abrirá su WhatsApp con el nombre, tamaño y precio exactos de ese
          producto listos para enviarte.
        </p>
      </div>
    </form>
  );
}
