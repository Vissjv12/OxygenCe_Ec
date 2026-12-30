"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  MessageCircle,
  Plus,
  Search,
  Trophy,
} from "lucide-react";
import type { DatosDashboardEstadisticas } from "../application/analytics-service";

const coloresSeccion = [
  "#355f8a",
  "#0ea5e9",
  "#10b981",
  "#7c3aed",
  "#f59e0b",
  "#ec4899",
  "#14b8a6",
  "#6366f1",
];

function construirRutaCurva(puntos: { x: number; y: number }[]): string {
  if (puntos.length === 0) return "";
  if (puntos.length === 1) return `M ${puntos[0]!.x} ${puntos[0]!.y}`;

  let d = `M ${puntos[0]!.x} ${puntos[0]!.y}`;
  for (let i = 0; i < puntos.length - 1; i += 1) {
    const p0 = puntos[i]!;
    const p1 = puntos[i + 1]!;
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export function DashboardAnalyticsClient({ datos }: { datos: DatosDashboardEstadisticas }) {
  const [rangoDias, setRangoDias] = useState<7 | 14 | 30>(14);
  const [categoriaFiltro, setCategoriaFiltro] = useState("");
  const [ordenRanking, setOrdenRanking] = useState<"whatsapp" | "vistas">("whatsapp");
  const [rankingExpandido, setRankingExpandido] = useState(false);
  const [busquedaProducto, setBusquedaProducto] = useState("");
  const [indiceHover, setIndiceHover] = useState<number | null>(null);

  const serieFiltrada = useMemo(
    () => datos.serie30Dias.slice(-rangoDias),
    [datos.serie30Dias, rangoDias]
  );

  const vistasPeriodo = useMemo(
    () => serieFiltrada.reduce((acc, p) => acc + p.vistas, 0),
    [serieFiltrada]
  );

  const clicsPeriodo = useMemo(
    () => serieFiltrada.reduce((acc, p) => acc + p.clicsWhatsapp, 0),
    [serieFiltrada]
  );

  const visitasSeccionesPeriodo = useMemo(
    () => serieFiltrada.reduce((acc, p) => acc + p.visitasSecciones, 0),
    [serieFiltrada]
  );

  const tasaInteres =
    vistasPeriodo > 0 ? Math.min(100, Math.round((clicsPeriodo / vistasPeriodo) * 1000) / 10) : 0;

  // Ranking dinámico por período y orden
  const productosOrdenados = useMemo(() => {
    const q = busquedaProducto.trim().toLowerCase();
    return datos.rankingProductos
      .filter((p) => {
        if (categoriaFiltro && p.categoriaId !== categoriaFiltro) return false;
        if (q && !`${p.nombre} ${p.categoriaNombre}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .map((p) => {
        const vistas =
          rangoDias === 7 ? p.vistas7d : rangoDias === 14 ? p.vistas14d : p.vistas30d;
        const whatsapp =
          rangoDias === 7 ? p.whatsapp7d : rangoDias === 14 ? p.whatsapp14d : p.whatsapp30d;
        return { ...p, vistas, whatsapp };
      })
      .sort((a, b) => {
        if (ordenRanking === "whatsapp") {
          return b.whatsapp - a.whatsapp || b.vistas - a.vistas || a.nombre.localeCompare(b.nombre);
        }
        return b.vistas - a.vistas || b.whatsapp - a.whatsapp || a.nombre.localeCompare(b.nombre);
      });
  }, [datos.rankingProductos, categoriaFiltro, busquedaProducto, rangoDias, ordenRanking]);

  const productoMasSolicitado = productosOrdenados[0] ?? null;

  // Visitas por sección filtradas por período
  const seccionesPeriodo = useMemo(() => {
    return datos.visitasPorSeccion
      .map((s) => ({
        nombre: s.nombre,
        visitas: rangoDias === 7 ? s.visitas7d : rangoDias === 14 ? s.visitas14d : s.visitas30d,
      }))
      .filter((s) => s.visitas > 0)
      .sort((a, b) => b.visitas - a.visitas);
  }, [datos.visitasPorSeccion, rangoDias]);

  const seccionTop = seccionesPeriodo[0] ?? null;
  const maxSeccion = Math.max(1, ...seccionesPeriodo.map((s) => s.visitas));

  // Geometría SVG para gráfica de evolución diaria
  const ancho = 560;
  const alto = 230;
  const padIzq = 38;
  const padDer = 18;
  const padArriba = 20;
  const padAbajo = 34;
  const maxValor = Math.max(
    4,
    ...serieFiltrada.map((p) => Math.max(p.vistas, p.clicsWhatsapp, p.visitasSecciones))
  );
  const pasoX =
    serieFiltrada.length > 1 ? (ancho - padIzq - padDer) / (serieFiltrada.length - 1) : 0;
  const escalaY = (val: number) =>
    alto - padAbajo - (val / maxValor) * (alto - padArriba - padAbajo);

  const puntosVistas = serieFiltrada.map((p, i) => ({
    x: padIzq + i * pasoX,
    y: escalaY(p.vistas),
  }));
  const puntosWa = serieFiltrada.map((p, i) => ({
    x: padIzq + i * pasoX,
    y: escalaY(p.clicsWhatsapp),
  }));

  const lineaVistas = construirRutaCurva(puntosVistas);
  const lineaWa = construirRutaCurva(puntosWa);
  const areaVistas =
    puntosVistas.length > 1
      ? `${lineaVistas} L ${puntosVistas[puntosVistas.length - 1]!.x} ${alto - padAbajo} L ${puntosVistas[0]!.x} ${alto - padAbajo} Z`
      : "";

  const puntoHover = indiceHover !== null ? serieFiltrada[indiceHover] : null;
  const productosVisiblesTabla = rankingExpandido
    ? productosOrdenados
    : productosOrdenados.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-oxy-title sm:text-3xl">
            Estadísticas y Visitas
          </h1>
          <p className="mt-1 text-sm sm:text-base text-oxy-body">
            Contadores reales de visitas a secciones, interés por producto y consultas directas a
            WhatsApp.
          </p>
        </div>

        <Link
          href="/admin/productos"
          className="inline-flex items-center gap-2 rounded-full bg-oxy-blue px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-oxy-blue-dark"
        >
          <Plus className="h-4 w-4" />
          <span>Ir a Mis Productos</span>
        </Link>
      </div>

      {/* Barra de filtros */}
      <div className="grid gap-4 rounded-2xl border border-stone-200/90 bg-white p-5 shadow-xs sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-stone-600">Período</label>
          <select
            value={rangoDias}
            onChange={(e) => setRangoDias(Number(e.target.value) as 7 | 14 | 30)}
            className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm font-medium text-oxy-title outline-none focus:border-oxy-blue focus:bg-white"
          >
            <option value={7}>Últimos 7 días</option>
            <option value={14}>Últimos 14 días</option>
            <option value={30}>Últimos 30 días</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-stone-600">Filtrar categoría</label>
          <select
            value={categoriaFiltro}
            onChange={(e) => setCategoriaFiltro(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm font-medium text-oxy-title outline-none focus:border-oxy-blue focus:bg-white"
          >
            <option value="">Todas las categorías</option>
            {datos.categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-stone-600">Producto #1 actual</label>
          <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-amber-50/60 px-3.5 py-2.5 text-sm">
            <Trophy className="h-4 w-4 shrink-0 text-amber-600" />
            <span className="truncate font-semibold text-oxy-title">
              {productoMasSolicitado &&
              (productoMasSolicitado.whatsapp > 0 || productoMasSolicitado.vistas > 0)
                ? productoMasSolicitado.nombre
                : "Esperando visitas"}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-stone-600">WhatsApp activo</label>
          <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm">
            <span className="truncate font-semibold text-oxy-title">
              {datos.kpis.numeroWhatsapp}
            </span>
            <Link
              href="/admin/whatsapp"
              className="text-xs font-semibold text-oxy-blue hover:underline"
            >
              Cambiar
            </Link>
          </div>
        </div>
      </div>

      {/* 3 Tarjetas KPI limpias enfocadas solo en contadores reales */}
      <div className="grid gap-5 md:grid-cols-3">
        {/* KPI 1: Consultas WhatsApp */}
        <div className="relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs">
          <p className="text-sm font-medium text-stone-500">Consultas por WhatsApp</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-oxy-title">{clicsPeriodo}</p>
          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-emerald-600">
            <MessageCircle className="h-4 w-4" />
            <span>Tasa de interés: {tasaInteres}%</span>
          </p>
          <svg viewBox="0 0 220 26" className="mt-3 h-6 w-full" preserveAspectRatio="none">
            <path
              d="M0 22 C 45 14, 90 25, 140 12 C 175 4, 200 14, 220 8 L 220 26 L 0 26 Z"
              fill="#10b981"
              fillOpacity="0.14"
            />
            <path
              d="M0 22 C 45 14, 90 25, 140 12 C 175 4, 200 14, 220 8"
              fill="none"
              stroke="#10b981"
              strokeWidth="2.2"
            />
          </svg>
        </div>

        {/* KPI 2: Vistas de Productos */}
        <div className="relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs">
          <p className="text-sm font-medium text-stone-500">Vistas de Productos</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-oxy-title">{vistasPeriodo}</p>
          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-sky-600">
            <Eye className="h-4 w-4" />
            <span>En los últimos {rangoDias} días</span>
          </p>
          <svg viewBox="0 0 220 26" className="mt-3 h-6 w-full" preserveAspectRatio="none">
            <path
              d="M0 18 C 50 24, 100 8, 155 16 C 185 20, 205 10, 220 12 L 220 26 L 0 26 Z"
              fill="#0ea5e9"
              fillOpacity="0.14"
            />
            <path
              d="M0 18 C 50 24, 100 8, 155 16 C 185 20, 205 10, 220 12"
              fill="none"
              stroke="#0ea5e9"
              strokeWidth="2.2"
            />
          </svg>
        </div>

        {/* KPI 3: Personas que ingresan a Secciones */}
        <div className="relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs">
          <p className="text-sm font-medium text-stone-500">Ingresos a Secciones</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-oxy-title">
            {visitasSeccionesPeriodo}
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-violet-600">
            <Compass className="h-4 w-4 shrink-0" />
            <span className="truncate">
              {seccionTop ? `Top: ${seccionTop.nombre}` : "Inicio, Catálogo, Tratamientos..."}
            </span>
          </p>
          <svg viewBox="0 0 220 26" className="mt-3 h-6 w-full" preserveAspectRatio="none">
            <path
              d="M0 20 C 60 12, 120 18, 175 8 C 198 5, 210 9, 220 6 L 220 26 L 0 26 Z"
              fill="#7c3aed"
              fillOpacity="0.14"
            />
            <path
              d="M0 20 C 60 12, 120 18, 175 8 C 198 5, 210 9, 220 6"
              fill="none"
              stroke="#7c3aed"
              strokeWidth="2.2"
            />
          </svg>
        </div>
      </div>

      {/* 2 Gráficas interactivas lado a lado */}
      <div className="grid gap-6 xl:grid-cols-2">
        {/* Gráfica 1: Vistas de Productos vs Consultas WhatsApp */}
        <div className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-lg font-semibold text-oxy-title">
                Vistas de Productos y Clics a WhatsApp
              </h2>
              <p className="text-xs text-stone-500">
                Evolución diaria real en los últimos {rangoDias} días.
              </p>
            </div>
            {puntoHover && (
              <span className="rounded-full bg-oxy-ice px-3 py-1 text-xs font-semibold text-oxy-blue">
                {puntoHover.etiqueta}: {puntoHover.vistas} vista(s) · {puntoHover.clicsWhatsapp}{" "}
                WhatsApp
              </span>
            )}
          </div>

          <div className="w-full overflow-x-auto">
            <svg viewBox={`0 0 ${ancho} ${alto}`} className="h-60 w-full min-w-[420px]">
              <defs>
                <linearGradient id="gradVistasProd" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {[0, 0.25, 0.5, 0.75, 1].map((f) => {
                const val = Math.round(maxValor * f);
                const y = escalaY(val);
                return (
                  <g key={f}>
                    <line
                      x1={padIzq}
                      x2={ancho - padDer}
                      y1={y}
                      y2={y}
                      stroke="#e7e5e4"
                      strokeDasharray={f === 0 ? undefined : "3 3"}
                    />
                    <text x={padIzq - 8} y={y + 4} textAnchor="end" fill="#78716c" fontSize="11">
                      {val}
                    </text>
                  </g>
                );
              })}

              {areaVistas && <path d={areaVistas} fill="url(#gradVistasProd)" />}
              {lineaVistas && (
                <path d={lineaVistas} fill="none" stroke="#0ea5e9" strokeWidth="2.5" />
              )}
              {lineaWa && <path d={lineaWa} fill="none" stroke="#10b981" strokeWidth="2.5" />}

              {serieFiltrada.map((p, idx) => {
                const pv = puntosVistas[idx]!;
                const pw = puntosWa[idx]!;
                const mostrarEtiqueta =
                  serieFiltrada.length <= 14 || idx % 4 === 0 || idx === serieFiltrada.length - 1;
                return (
                  <g
                    key={p.fechaIso}
                    onMouseEnter={() => setIndiceHover(idx)}
                    onMouseLeave={() => setIndiceHover(null)}
                    className="cursor-pointer"
                  >
                    <circle cx={pv.x} cy={pv.y} r={indiceHover === idx ? 5 : 3.2} fill="#0ea5e9" />
                    <circle cx={pw.x} cy={pw.y} r={indiceHover === idx ? 5 : 3.2} fill="#10b981" />
                    {mostrarEtiqueta && (
                      <text
                        x={pv.x}
                        y={alto - 10}
                        textAnchor="middle"
                        fill="#78716c"
                        fontSize="10.5"
                      >
                        {p.etiqueta}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-stone-600">
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-sky-500" />
              Vistas de productos
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-emerald-500" />
              Clics en WhatsApp
            </span>
          </div>
        </div>

        {/* Gráfica 2: Cuántas personas ingresan a cada sección */}
        <div className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs">
          <div className="mb-5">
            <h2 className="font-serif text-lg font-semibold text-oxy-title">
              Visitas por Sección de la Página
            </h2>
            <p className="text-xs text-stone-500">
              Muestra cuántas personas ingresaron a Portada, Catálogo, categorías, Tratamientos o
              Quiz en los últimos {rangoDias} días.
            </p>
          </div>

          {seccionesPeriodo.length === 0 ? (
            <div className="flex h-52 flex-col items-center justify-center rounded-xl border border-dashed border-stone-200 bg-stone-50/60 p-6 text-center">
              <Compass className="h-8 w-8 text-stone-300" />
              <p className="mt-2 text-sm font-semibold text-oxy-title">
                Aún no hay ingresos registrados en este período
              </p>
              <p className="mt-1 text-xs text-stone-500">
                En cuanto los visitantes naveguen por Inicio, Catálogo o el Quiz, aparecerá el
                desglose aquí automáticamente.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {seccionesPeriodo.slice(0, 8).map((sec, idx) => {
                const color = coloresSeccion[idx % coloresSeccion.length]!;
                const pct = Math.max(8, Math.round((sec.visitas / maxSeccion) * 100));
                return (
                  <div key={sec.nombre} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-oxy-title">{sec.nombre}</span>
                      <span className="text-xs font-semibold text-oxy-blue">
                        {sec.visitas} {sec.visitas === 1 ? "visita" : "visitas"}
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-stone-100">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Contador de visitas por producto DESPLEGABLE (para ver el más solicitado) */}
      <div className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 px-6 py-5">
          <div>
            <h2 className="font-serif text-lg font-semibold text-oxy-title">
              Contador de Visitas por Producto (Más Solicitados)
            </h2>
            <p className="text-xs text-stone-500">
              Despliega la lista completa para identificar qué productos generan más vistas y
              consultas por WhatsApp.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={busquedaProducto}
                onChange={(e) => setBusquedaProducto(e.target.value)}
                placeholder="Buscar producto..."
                className="w-48 rounded-xl border border-stone-200 bg-stone-50/70 py-2 pl-9 pr-3 text-xs text-oxy-title outline-none focus:border-oxy-blue focus:bg-white"
              />
            </div>

            <select
              value={ordenRanking}
              onChange={(e) => setOrdenRanking(e.target.value as "whatsapp" | "vistas")}
              className="rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2 text-xs font-semibold text-oxy-title outline-none focus:border-oxy-blue"
            >
              <option value="whatsapp">Ordenar: Más solicitados (WhatsApp)</option>
              <option value="vistas">Ordenar: Más visitados</option>
            </select>

            <button
              type="button"
              onClick={() => setRankingExpandido((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-oxy-blue px-4 py-2 text-xs font-semibold text-white transition hover:bg-oxy-blue-dark"
            >
              <span>
                {rankingExpandido
                  ? "Contraer listado"
                  : `Desplegar todos (${productosOrdenados.length})`}
              </span>
              {rankingExpandido ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-stone-100 bg-stone-50/80 text-xs font-semibold text-stone-500">
                <th className="w-16 py-3 pl-6 pr-2">#</th>
                <th className="py-3 px-3">Producto</th>
                <th className="py-3 px-3">Categoría</th>
                <th className="py-3 px-3 text-right">Precio USD</th>
                <th className="py-3 px-3 text-right">Visitas ({rangoDias}d)</th>
                <th className="py-3 pl-3 pr-6 text-right">Consultas WhatsApp ({rangoDias}d)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {productosVisiblesTabla.map((p, idx) => (
                <tr key={p.id} className="hover:bg-stone-50/70">
                  <td className="py-3.5 pl-6 pr-2">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                        idx === 0
                          ? "bg-amber-100 text-amber-800"
                          : idx === 1
                            ? "bg-sky-100 text-sky-800"
                            : idx === 2
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-stone-100 text-stone-600"
                      }`}
                    >
                      {idx + 1}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 font-semibold text-oxy-title">
                    <Link href={`/admin/productos/${p.id}`} className="hover:text-oxy-blue">
                      {p.nombre}
                    </Link>
                  </td>
                  <td className="py-3.5 px-3 text-stone-600">{p.categoriaNombre}</td>
                  <td className="py-3.5 px-3 text-right font-medium text-oxy-body">
                    ${Number(p.precioBaseUsd).toFixed(2)}
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-700">
                      <Eye className="h-3.5 w-3.5" />
                      {p.vistas}
                    </span>
                  </td>
                  <td className="py-3.5 pl-3 pr-6 text-right">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                      <MessageCircle className="h-3.5 w-3.5" />
                      {p.whatsapp}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {!rankingExpandido && productosOrdenados.length > 4 && (
          <div className="border-t border-stone-100 bg-stone-50/50 px-6 py-3 text-center">
            <button
              type="button"
              onClick={() => setRankingExpandido(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-oxy-blue hover:underline"
            >
              <span>Mostrar los {productosOrdenados.length - 4} productos restantes</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
