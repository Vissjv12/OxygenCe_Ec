"use client";

import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { useState } from "react";
import type { TaxonomiasCatalogo } from "@/modules/catalog/domain/entities";

interface CatalogFiltersBarProps {
  taxonomias: TaxonomiasCatalogo;
  valores: {
    q: string;
    categoria: string;
    linea: string;
    necesidad: string;
    orden: string;
    destacados: boolean;
    ofertas: boolean;
  };
  totalResultados: number;
}

export function CatalogFiltersBar({
  taxonomias,
  valores,
  totalResultados,
}: CatalogFiltersBarProps) {
  const router = useRouter();
  const [busqueda, setBusqueda] = useState(valores.q);

  const aplicarFiltro = (parches: Partial<typeof valores>) => {
    const nuevo = { ...valores, q: busqueda, ...parches };
    const params = new URLSearchParams();
    if (nuevo.q.trim()) params.set("q", nuevo.q.trim());
    if (nuevo.categoria) params.set("categoria", nuevo.categoria);
    if (nuevo.linea) params.set("linea", nuevo.linea);
    if (nuevo.necesidad) params.set("necesidad", nuevo.necesidad);
    if (nuevo.orden && nuevo.orden !== "destacados") params.set("orden", nuevo.orden);
    if (nuevo.destacados) params.set("destacados", "1");
    if (nuevo.ofertas) params.set("ofertas", "1");

    const qs = params.toString();
    router.push(qs ? `/productos?${qs}` : "/productos");
  };

  const hayFiltrosActivos = Boolean(
    valores.q ||
      valores.categoria ||
      valores.linea ||
      valores.necesidad ||
      valores.destacados ||
      valores.ofertas
  );

  return (
    <div className="mb-8 space-y-4">
      <div className="grid gap-3 md:grid-cols-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            aplicarFiltro({ q: busqueda });
          }}
          className="relative md:col-span-2"
        >
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-oxy-body" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar producto o ingrediente..."
            className="w-full rounded-[25px] border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-oxy-title outline-none focus:border-oxy-blue"
          />
        </form>

        <select
          value={valores.categoria}
          onChange={(e) => aplicarFiltro({ categoria: e.target.value })}
          className="rounded-[25px] border border-slate-200 bg-white px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
        >
          <option value="">Categoría: Todas</option>
          {taxonomias.categorias.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.nombre}
            </option>
          ))}
        </select>

        <select
          value={valores.necesidad}
          onChange={(e) => aplicarFiltro({ necesidad: e.target.value })}
          className="rounded-[25px] border border-slate-200 bg-white px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
        >
          <option value="">Piel: Todas</option>
          {taxonomias.necesidades.map((n) => (
            <option key={n.id} value={n.slug}>
              {n.nombre}
            </option>
          ))}
        </select>

        <select
          value={valores.orden}
          onChange={(e) => aplicarFiltro({ orden: e.target.value })}
          className="rounded-[25px] border border-slate-200 bg-white px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
        >
          <option value="destacados">Ordenar: Más vendidos</option>
          <option value="az">Alfabéticamente, A–Z</option>
          <option value="za">Alfabéticamente, Z–A</option>
          <option value="precio_asc">Precio: menor a mayor</option>
          <option value="precio_desc">Precio: mayor a menor</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-oxy-border pb-3 text-xs text-oxy-body">
        <div className="flex flex-wrap items-center gap-2">
          <span>
            {totalResultados} {totalResultados === 1 ? "producto" : "productos"}
          </span>

          <select
            value={valores.linea}
            onChange={(e) => aplicarFiltro({ linea: e.target.value })}
            className="rounded-full border border-slate-200 bg-oxy-ice/50 px-3 py-1 text-xs font-medium text-oxy-blue outline-none"
          >
            <option value="">Todas las líneas</option>
            {taxonomias.lineas.map((l) => (
              <option key={l.id} value={l.slug}>
                Línea {l.nombre}
              </option>
            ))}
          </select>
        </div>

        {hayFiltrosActivos && (
          <button
            type="button"
            onClick={() => {
              setBusqueda("");
              router.push("/productos");
            }}
            className="inline-flex cursor-pointer items-center gap-1 font-medium text-oxy-blue hover:underline"
          >
            <X className="h-3.5 w-3.5" />
            <span>Limpiar filtros</span>
          </button>
        )}
      </div>
    </div>
  );
}
