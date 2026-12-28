"use client";

import { useState, useTransition } from "react";
import { Layers, Plus, Save, Trash2, X } from "lucide-react";
import type { TaxonomiasCatalogo } from "../domain/entities";
import { accionCrearVariosProductos } from "./actions";

interface BulkAddProductsModalProps {
  taxonomias: TaxonomiasCatalogo;
  onCerrar: () => void;
  onGuardado: (mensaje: string) => void;
}

interface FilaRapida {
  idLocal: number;
  nombre: string;
  precioBaseUsd: string;
  resumenCorto: string;
  fotoUrl: string;
  esDestacado: boolean;
}

export function BulkAddProductsModal({
  taxonomias,
  onCerrar,
  onGuardado,
}: BulkAddProductsModalProps) {
  const [pendiente, iniciarTransicion] = useTransition();
  const [error, setError] = useState("");
  const [categoriaGrupoId, setCategoriaGrupoId] = useState(taxonomias.categorias[0]?.id ?? "");
  const [lineaGrupoId, setLineaGrupoId] = useState("");
  const [publicarAlGuardar, setPublicarAlGuardar] = useState(true);

  const [filas, setFilas] = useState<FilaRapida[]>([
    { idLocal: 1, nombre: "", precioBaseUsd: "", resumenCorto: "", fotoUrl: "", esDestacado: false },
    { idLocal: 2, nombre: "", precioBaseUsd: "", resumenCorto: "", fotoUrl: "", esDestacado: false },
    { idLocal: 3, nombre: "", precioBaseUsd: "", resumenCorto: "", fotoUrl: "", esDestacado: false },
  ]);

  const agregarFilas = (cantidad: number) => {
    setFilas((prev) => {
      const base = (prev[prev.length - 1]?.idLocal ?? 0) + 1;
      const nuevas: FilaRapida[] = Array.from({ length: cantidad }, (_, i) => ({
        idLocal: base + i,
        nombre: "",
        precioBaseUsd: "",
        resumenCorto: "",
        fotoUrl: "",
        esDestacado: false,
      }));
      return [...prev, ...nuevas].slice(0, 50);
    });
  };

  const actualizarFila = (idLocal: number, cambios: Partial<FilaRapida>) => {
    setFilas((prev) => prev.map((f) => (f.idLocal === idLocal ? { ...f, ...cambios } : f)));
  };

  const quitarFila = (idLocal: number) => {
    setFilas((prev) => (prev.length > 1 ? prev.filter((f) => f.idLocal !== idLocal) : prev));
  };

  const filasConDatos = filas.filter((f) => f.nombre.trim().length > 0);

  const manejarGuardarLote = () => {
    setError("");
    if (filasConDatos.length === 0) {
      setError("Escribe el nombre y precio de al menos un producto.");
      return;
    }

    iniciarTransicion(async () => {
      const res = await accionCrearVariosProductos(
        filasConDatos.map((f) => ({
          nombre: f.nombre,
          categoriaId: categoriaGrupoId,
          lineaId: lineaGrupoId || null,
          precioBaseUsd: f.precioBaseUsd,
          resumenCorto: f.resumenCorto,
          fotoUrl: f.fotoUrl,
          esDestacado: f.esDestacado,
          activo: publicarAlGuardar,
        }))
      );

      if (!res.exito) {
        setError(res.mensaje);
        return;
      }

      onGuardado(res.mensaje);
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCerrar();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Cabecera */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-oxy-ice text-oxy-blue">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-oxy-title">
                Agregar varios productos por grupo
              </h2>
              <p className="text-xs text-oxy-body">
                Elige la categoría y línea del grupo y carga varios productos de una sola vez.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            className="cursor-pointer rounded-full p-2 text-oxy-body hover:bg-slate-100 hover:text-oxy-title"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Selector de grupo común */}
        <div className="grid gap-3 border-b border-slate-200 bg-oxy-ice/50 px-6 py-4 sm:grid-cols-3">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-oxy-title">
              Categoría del grupo *
            </label>
            <select
              value={categoriaGrupoId}
              onChange={(e) => setCategoriaGrupoId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-oxy-title outline-none focus:border-oxy-blue"
            >
              {taxonomias.categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-semibold text-oxy-title">
              Línea del grupo (opcional)
            </label>
            <select
              value={lineaGrupoId}
              onChange={(e) => setLineaGrupoId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-oxy-title outline-none focus:border-oxy-blue"
            >
              <option value="">Sin línea específica</option>
              {taxonomias.lineas.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <label className="flex w-full cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-oxy-title">
              <input
                type="checkbox"
                checked={publicarAlGuardar}
                onChange={(e) => setPublicarAlGuardar(e.target.checked)}
                className="h-4 w-4 accent-oxy-blue"
              />
              <span>Publicar visibles al guardar</span>
            </label>
          </div>
        </div>

        {/* Tabla editable */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-oxy-body">
                  <th className="py-2 pr-2">#</th>
                  <th className="py-2 px-2">Nombre del producto *</th>
                  <th className="py-2 px-2 w-28">Precio USD *</th>
                  <th className="py-2 px-2">Resumen corto</th>
                  <th className="py-2 px-2">Enlace foto (opcional)</th>
                  <th className="py-2 px-2 text-center w-20">Destacado</th>
                  <th className="py-2 pl-2 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filas.map((f, idx) => (
                  <tr key={f.idLocal}>
                    <td className="py-2 pr-2 font-semibold text-oxy-body">{idx + 1}</td>
                    <td className="py-2 px-2">
                      <input
                        type="text"
                        value={f.nombre}
                        onChange={(e) => actualizarFila(f.idLocal, { nombre: e.target.value })}
                        placeholder="Ej. Oxygen Ceuticals Cream"
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-oxy-title outline-none focus:border-oxy-blue"
                      />
                    </td>
                    <td className="py-2 px-2">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={f.precioBaseUsd}
                        onChange={(e) =>
                          actualizarFila(f.idLocal, { precioBaseUsd: e.target.value })
                        }
                        placeholder="55.00"
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-oxy-title outline-none focus:border-oxy-blue"
                      />
                    </td>
                    <td className="py-2 px-2">
                      <input
                        type="text"
                        value={f.resumenCorto}
                        onChange={(e) =>
                          actualizarFila(f.idLocal, { resumenCorto: e.target.value })
                        }
                        placeholder="Descripción breve..."
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-oxy-title outline-none focus:border-oxy-blue"
                      />
                    </td>
                    <td className="py-2 px-2">
                      <input
                        type="url"
                        value={f.fotoUrl}
                        onChange={(e) => actualizarFila(f.idLocal, { fotoUrl: e.target.value })}
                        placeholder="https://..."
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-oxy-title outline-none focus:border-oxy-blue"
                      />
                    </td>
                    <td className="py-2 px-2 text-center">
                      <input
                        type="checkbox"
                        checked={f.esDestacado}
                        onChange={(e) =>
                          actualizarFila(f.idLocal, { esDestacado: e.target.checked })
                        }
                        className="h-4 w-4 accent-oxy-blue"
                      />
                    </td>
                    <td className="py-2 pl-2 text-right">
                      <button
                        type="button"
                        onClick={() => quitarFila(f.idLocal)}
                        className="cursor-pointer rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        title="Quitar fila"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => agregarFilas(1)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-oxy-title hover:border-oxy-blue hover:text-oxy-blue"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Agregar 1 fila</span>
            </button>
            <button
              type="button"
              onClick={() => agregarFilas(5)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-oxy-title hover:border-oxy-blue hover:text-oxy-blue"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Agregar 5 filas</span>
            </button>
          </div>
        </div>

        {/* Pie */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <p className="text-xs text-oxy-body">
            Listos para guardar: <strong className="text-oxy-title">{filasConDatos.length}</strong>{" "}
            producto(s)
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCerrar}
              className="cursor-pointer px-4 py-2 text-xs font-semibold text-oxy-body hover:text-oxy-title"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={pendiente || filasConDatos.length === 0}
              onClick={manejarGuardarLote}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-oxy-blue px-6 py-2 text-xs font-semibold text-white transition hover:bg-oxy-blue-dark disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>
                {pendiente
                  ? "Guardando lote..."
                  : `Guardar ${filasConDatos.length || ""} producto(s)`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
