"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Eye,
  MessageCircle,
  Package,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import type { DatosDashboardEstadisticas } from "../application/analytics-service";

const etiquetasActividad: Record<string, string> = {
  LOGIN_EXITOSO: "Iniciaste sesión en el panel",
  LOGOUT: "Cerraste sesión",
  CAMBIO_CONTRASENA: "Actualizaste tu contraseña",
  PRODUCTO_CREADO: "Agregaste producto(s) al catálogo",
  PRODUCTO_ACTUALIZADO: "Actualizaste producto(s)",
  PRODUCTO_ELIMINADO: "Eliminaste producto(s)",
  SECCION_ACTUALIZADA: "Cambiaste las partes visibles de tu página",
  CONFIGURACION_ACTUALIZADA: "Actualizaste WhatsApp o redes sociales",
};

const coloresCategoria = [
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
  const [busquedaAlertas, setBusquedaAlertas] = useState("");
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

  const alertasFiltradas = useMemo(() => {
    const q = busquedaAlertas.trim().toLowerCase();
    return datos.productosAtencion.filter((item) => {
      if (categoriaFiltro && item.categoriaId !== categoriaFiltro) return false;
      if (q && !`${item.nombre} ${item.categoriaNombre} ${item.motivo}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [datos.productosAtencion, categoriaFiltro, busquedaAlertas]);

  const categoriasChart = useMemo(() => {
    const base = categoriaFiltro
      ? datos.porCategoria.filter((c) => c.categoriaId === categoriaFiltro)
      : datos.porCategoria;
    return base.filter((c) => c.totalProductos > 0 || base.length <= 6).slice(0, 8);
  }, [datos.porCategoria, categoriaFiltro]);

  // Geometría limpia SVG para gráfica 1 (Interés y Consultas WhatsApp)
  const ancho = 560;
  const alto = 230;
  const padIzq = 38;
  const padDer = 18;
  const padArriba = 20;
  const padAbajo = 34;
  const maxValor = Math.max(
    4,
    ...serieFiltrada.map((p) => Math.max(p.vistas, p.clicsWhatsapp))
  );
  const pasoX =
    serieFiltrada.length > 1
      ? (ancho - padIzq - padDer) / (serieFiltrada.length - 1)
      : 0;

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
  const maxCat = Math.max(1, ...categoriasChart.map((c) => c.totalProductos));

  return (
    <div className="space-y-6">
      {/* Cabecera estilo Filament con fuente Serif de marca */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-oxy-title sm:text-3xl">
            Resumen y Estadísticas
          </h1>
          <p className="mt-1 text-sm text-oxy-body">
            Rendimiento real de tu catálogo en Ecuador, consultas por WhatsApp y tareas pendientes.
          </p>
        </div>

        <Link
          href="/admin/productos"
          className="inline-flex items-center gap-2 rounded-full bg-oxy-blue px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-oxy-blue-dark"
        >
          <Plus className="h-4 w-4" />
          <span>Gestionar Productos</span>
        </Link>
      </div>

      {/* Barra de filtros blanca estilo Filament */}
      <div className="grid gap-4 rounded-2xl border border-stone-200/90 bg-white p-5 shadow-xs sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-stone-600">Período de análisis</label>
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
          <label className="block text-xs font-semibold text-stone-600">Categoría de producto</label>
          <select
            value={categoriaFiltro}
            onChange={(e) => setCategoriaFiltro(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm font-medium text-oxy-title outline-none focus:border-oxy-blue focus:bg-white"
          >
            <option value="">Todas las categorías</option>
            {datos.porCategoria.map((c) => (
              <option key={c.categoriaId} value={c.categoriaId}>
                {c.nombre} ({c.totalProductos})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-stone-600">WhatsApp conectado</label>
          <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm">
            <span className="truncate font-semibold text-oxy-title">{datos.kpis.numeroWhatsapp}</span>
            <Link href="/admin/whatsapp" className="text-xs font-semibold text-oxy-blue hover:underline">
              Editar
            </Link>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-stone-600">Secciones de portada</label>
          <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm">
            <span className="font-semibold text-oxy-title">
              {datos.kpis.seccionesActivas} de {datos.kpis.totalSecciones} activas
            </span>
            <Link href="/admin/secciones" className="text-xs font-semibold text-oxy-blue hover:underline">
              Ajustar
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Tarjetas KPI estilo Filament con curvas de color semántico abajo */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {/* KPI 1: Esmeralda — Consultas WhatsApp */}
        <div className="relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs">
          <p className="text-sm font-medium text-stone-500">Consultas por WhatsApp</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-oxy-title">{clicsPeriodo}</p>
          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-emerald-600">
            <MessageCircle className="h-4 w-4" />
            <span>En los últimos {rangoDias} días</span>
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

        {/* KPI 2: Azul Oxígeno — Vistas de Productos */}
        <div className="relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs">
          <p className="text-sm font-medium text-stone-500">Vistas de Productos</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-oxy-title">{vistasPeriodo}</p>
          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-sky-600">
            <Eye className="h-4 w-4" />
            <span>Conversión: {datos.kpis.tasaConversionPct}%</span>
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

        {/* KPI 3: Ámbar — Productos que requieren atención */}
        <div className="relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs">
          <p className="text-sm font-medium text-stone-500">Requieren Atención</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-oxy-title">
            {datos.kpis.totalAlertas}
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-amber-600">
            <AlertTriangle className="h-4 w-4" />
            <span>{datos.kpis.productosSinFoto} sin fotos reales aún</span>
          </p>
          <svg viewBox="0 0 220 26" className="mt-3 h-6 w-full" preserveAspectRatio="none">
            <path
              d="M0 14 C 55 20, 115 22, 165 14 C 195 10, 210 18, 220 15 L 220 26 L 0 26 Z"
              fill="#f59e0b"
              fillOpacity="0.15"
            />
            <path
              d="M0 14 C 55 20, 115 22, 165 14 C 195 10, 210 18, 220 15"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2.2"
            />
          </svg>
        </div>

        {/* KPI 4: Violeta Dermocosmético — Catálogo Publicado */}
        <div className="relative overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs">
          <p className="text-sm font-medium text-stone-500">Catálogo Publicado</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-oxy-title">
            {datos.kpis.productosVisibles}{" "}
            <span className="text-base font-normal text-stone-400">
              / {datos.kpis.totalProductos}
            </span>
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-violet-600">
            <Sparkles className="h-4 w-4" />
            <span>Promedio: ${datos.kpis.precioPromedioUsd.toFixed(2)} USD</span>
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

      {/* 2 Gráficas interactivas lado a lado estilo Filament */}
      <div className="grid gap-6 xl:grid-cols-2">
        {/* Gráfica 1: Curvas suaves de Vistas vs Clics WhatsApp */}
        <div className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-lg font-semibold text-oxy-title">
                Vistas y Consultas por WhatsApp
              </h2>
              <p className="text-xs text-stone-500">
                Se alimenta automáticamente cada vez que alguien abre un producto o toca WhatsApp.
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
                <linearGradient id="gradVistas" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {/* Líneas horizontales limpias */}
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

              {/* Área y línea de Vistas */}
              {areaVistas && <path d={areaVistas} fill="url(#gradVistas)" />}
              {lineaVistas && (
                <path d={lineaVistas} fill="none" stroke="#0ea5e9" strokeWidth="2.5" />
              )}

              {/* Línea de Clics WhatsApp */}
              {lineaWa && (
                <path d={lineaWa} fill="none" stroke="#10b981" strokeWidth="2.5" />
              )}

              {/* Puntos interactivos y etiquetas X */}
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

        {/* Gráfica 2: Distribución del Catálogo por Categoría (Multi-color armónico) */}
        <div className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs">
          <div className="mb-5">
            <h2 className="font-serif text-lg font-semibold text-oxy-title">
              Catálogo por Categoría
            </h2>
            <p className="text-xs text-stone-500">
              Cantidad de productos cargados y consultas recibidas en cada categoría.
            </p>
          </div>

          <div className="space-y-4">
            {categoriasChart.map((cat, idx) => {
              const color = coloresCategoria[idx % coloresCategoria.length]!;
              const porcentaje = Math.max(6, Math.round((cat.totalProductos / maxCat) * 100));
              return (
                <div key={cat.categoriaId} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-oxy-title">{cat.nombre}</span>
                    <span className="text-xs text-stone-500">
                      <strong className="text-oxy-title">{cat.totalProductos}</strong> producto(s)
                      {cat.consultas > 0 ? ` · ${cat.consultas} WhatsApp` : ""}
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-stone-100">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${porcentaje}%`, backgroundColor: color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Fila inferior: Tabla "Productos que requieren atención" + Actividad Reciente */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-xs xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 px-6 py-4">
            <div>
              <h2 className="font-serif text-lg font-semibold text-oxy-title">
                Productos que requieren atención
              </h2>
              <p className="text-xs text-stone-500">
                Revisa aquí productos sin foto, agotados o guardados como borrador.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                value={busquedaAlertas}
                onChange={(e) => setBusquedaAlertas(e.target.value)}
                placeholder="Buscar alerta..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50/70 py-2 pl-9 pr-3 text-sm text-oxy-title outline-none focus:border-oxy-blue focus:bg-white"
              />
            </div>
          </div>

          {alertasFiltradas.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Package className="mx-auto h-9 w-9 text-emerald-500" />
              <p className="text-sm font-semibold text-oxy-title">¡Tu catálogo está al día!</p>
              <p className="text-xs text-stone-500">
                No hay productos pendientes de foto ni alertas activas con este filtro.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[580px] text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-100 bg-stone-50/80 text-xs font-semibold text-stone-500">
                    <th className="py-3 pl-6 pr-3">Producto</th>
                    <th className="py-3 px-3">Categoría</th>
                    <th className="py-3 px-3">Precio</th>
                    <th className="py-3 px-3">Motivo</th>
                    <th className="py-3 pl-3 pr-6 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {alertasFiltradas.slice(0, 8).map((item) => (
                    <tr key={item.id} className="hover:bg-stone-50/70">
                      <td className="py-3.5 pl-6 pr-3 font-semibold text-oxy-title">
                        {item.nombre}
                      </td>
                      <td className="py-3.5 px-3 text-stone-600">{item.categoriaNombre}</td>
                      <td className="py-3.5 px-3 font-semibold text-oxy-blue">
                        ${Number(item.precioBaseUsd).toFixed(2)}
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                            item.severidad === "red"
                              ? "bg-red-50 text-red-700"
                              : item.severidad === "amber"
                                ? "bg-amber-50 text-amber-800"
                                : "bg-stone-100 text-stone-600"
                          }`}
                        >
                          {item.motivo}
                        </span>
                      </td>
                      <td className="py-3.5 pl-3 pr-6 text-right">
                        <Link
                          href={`/admin/productos/${item.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-oxy-blue hover:underline"
                        >
                          <span>Completar</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Últimos cambios */}
        <div className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs xl:col-span-4 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-oxy-blue" />
            <h2 className="font-serif text-lg font-semibold text-oxy-title">Actividad Reciente</h2>
          </div>

          {datos.actividadReciente.length === 0 ? (
            <p className="text-sm text-stone-500">Sin actividad registrada aún.</p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {datos.actividadReciente.map((ev) => (
                <li key={ev.id} className="flex items-start justify-between gap-3 py-3 text-sm">
                  <span className="text-oxy-title">
                    {etiquetasActividad[ev.accion] ?? "Cambio guardado en el panel"}
                  </span>
                  <span className="shrink-0 text-xs text-stone-400">
                    {new Intl.DateTimeFormat("es-EC", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(new Date(ev.creadoEnIso))}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
