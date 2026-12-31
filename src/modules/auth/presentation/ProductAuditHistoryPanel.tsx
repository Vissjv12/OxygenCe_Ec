"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  DollarSign,
  Package,
  PackagePlus,
  Search,
  Trash2,
} from "lucide-react";
import type { EventoCambioProductoResumen } from "../domain/entities";

interface ProductAuditHistoryPanelProps {
  cambios: EventoCambioProductoResumen[];
}

type FiltroPeriodo = "7" | "30" | "90" | "todos";
type FiltroTipo = "todos" | "precios" | "altas_bajas" | "otros";

function formatearFechaEc(fecha: Date): string {
  return new Intl.DateTimeFormat("es-EC", {
    timeZone: "America/Guayaquil",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(fecha));
}

function esCambioDePrecio(ev: EventoCambioProductoResumen): boolean {
  return (
    ev.accion === "PRODUCTO_PRECIO_MODIFICADO" || Boolean(ev.detalleJson.cambioPrecio)
  );
}

function obtenerNombreProducto(ev: EventoCambioProductoResumen): string {
  const nombre = ev.detalleJson.nombre;
  if (typeof nombre === "string" && nombre.trim().length > 0) return nombre;
  if (ev.tipoEntidad === "producto_lote") {
    const cant = ev.detalleJson.cantidad ?? ev.detalleJson.cantidadEliminada;
    return `Acción masiva (${typeof cant === "number" ? cant : "varios"} productos)`;
  }
  return "Producto del catálogo";
}

function describirCambio(ev: EventoCambioProductoResumen): string {
  const d = ev.detalleJson;
  if (ev.accion === "PRODUCTO_CREADO") {
    const precio = typeof d.precioBaseUsd === "string" ? ` ($${d.precioBaseUsd} USD)` : "";
    return d.duplicadoDe ? "Producto duplicado en catálogo" : `Producto agregado${precio}`;
  }
  if (ev.accion === "PRODUCTO_ELIMINADO") {
    return "Producto eliminado del catálogo";
  }
  if (ev.accion === "PRODUCTO_PRECIO_MODIFICADO" || d.cambioPrecio) {
    const campos = Array.isArray(d.camposModificados)
      ? d.camposModificados.filter((c): c is string => typeof c === "string")
      : [];
    return campos.length > 0 ? `Modificado: ${campos.join(", ")}` : "Precio actualizado";
  }
  if (typeof d.campo === "string") {
    const mapa: Record<string, string> = {
      activo: d.valor ? "Puesto visible en la página" : "Ocultado de la página",
      esDestacado: d.valor ? "Marcado en Más Vendidos" : "Retirado de Más Vendidos",
      esOferta: d.valor ? "Marcado en Ofertas" : "Retirado de Ofertas",
    };
    return mapa[d.campo] ?? "Estado actualizado";
  }
  if (Array.isArray(d.camposModificados) && d.camposModificados.length > 0) {
    const campos = d.camposModificados.filter((c): c is string => typeof c === "string");
    return `Modificado: ${campos.join(", ")}`;
  }
  if (ev.tipoEntidad === "producto_lote") {
    return "Actualización grupal de productos";
  }
  return "Datos del producto actualizados";
}

export function ProductAuditHistoryPanel({ cambios }: ProductAuditHistoryPanelProps) {
  const [periodo, setPeriodo] = useState<FiltroPeriodo>("30");
  const [tipo, setTipo] = useState<FiltroTipo>("todos");
  const [busqueda, setBusqueda] = useState("");
  const [ahoraRef] = useState<number>(() => Date.now());

  const cambiosEnPeriodo = useMemo(() => {
    if (periodo === "todos") return cambios;
    const dias = Number(periodo);
    const limiteMs = ahoraRef - dias * 24 * 60 * 60 * 1000;
    return cambios.filter((ev) => new Date(ev.creadoEn).getTime() >= limiteMs);
  }, [cambios, periodo, ahoraRef]);

  const totalCambiosPrecio = useMemo(
    () => cambiosEnPeriodo.filter(esCambioDePrecio).length,
    [cambiosEnPeriodo]
  );

  const cambiosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return cambiosEnPeriodo.filter((ev) => {
      if (tipo === "precios" && !esCambioDePrecio(ev)) return false;
      if (
        tipo === "altas_bajas" &&
        ev.accion !== "PRODUCTO_CREADO" &&
        ev.accion !== "PRODUCTO_ELIMINADO"
      ) {
        return false;
      }
      if (
        tipo === "otros" &&
        (esCambioDePrecio(ev) ||
          ev.accion === "PRODUCTO_CREADO" ||
          ev.accion === "PRODUCTO_ELIMINADO")
      ) {
        return false;
      }
      if (q) {
        const texto = `${obtenerNombreProducto(ev)} ${describirCambio(ev)} ${ev.usuarioNombre ?? ""}`.toLowerCase();
        if (!texto.includes(q)) return false;
      }
      return true;
    });
  }, [cambiosEnPeriodo, tipo, busqueda]);

  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 bg-stone-50/90 px-6 py-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-oxy-blue">
            <DollarSign className="h-4 w-4" />
            <span>Seguimiento de Cambios en Productos y Precios</span>
          </div>
          <p className="text-xs text-oxy-body">
            Registro permanente de cada modificación en precios, stock o productos para detectar
            cambios no autorizados.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>
              {totalCambiosPrecio}{" "}
              {totalCambiosPrecio === 1 ? "cambio de precio" : "cambios de precio"}
            </span>
          </span>
          <span className="rounded-full bg-oxy-ice px-3 py-1 text-xs font-semibold text-oxy-blue">
            {cambiosEnPeriodo.length} movimientos
          </span>
        </div>
      </div>

      {/* Controles de período, tipo y búsqueda */}
      <div className="space-y-3 border-b border-stone-100 px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Selector de período */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-oxy-body">
              <Clock className="h-3.5 w-3.5" />
              Período:
            </span>
            {(
              [
                { id: "7", label: "7 días" },
                { id: "30", label: "30 días" },
                { id: "90", label: "90 días" },
                { id: "todos", label: "Todo" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPeriodo(opt.id)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
                  periodo === opt.id
                    ? "bg-oxy-blue text-white"
                    : "border border-stone-200 bg-white text-oxy-body hover:border-oxy-blue hover:text-oxy-blue"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Buscador */}
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-oxy-body" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar producto..."
              className="w-full rounded-full border border-stone-200 bg-white py-1.5 pl-8 pr-3 text-xs text-oxy-title outline-none focus:border-oxy-blue"
            />
          </div>
        </div>

        {/* Filtros por tipo */}
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "todos", label: "Todos los cambios" },
              { id: "precios", label: "Solo cambios de precio" },
              { id: "altas_bajas", label: "Nuevos y eliminados" },
              { id: "otros", label: "Visibilidad, stock y lotes" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setTipo(f.id)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                tipo === f.id
                  ? "bg-oxy-ice font-semibold text-oxy-blue ring-1 ring-oxy-blue/30"
                  : "bg-stone-50 text-oxy-body hover:bg-stone-100"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de registros */}
      <div className="divide-y divide-stone-100 max-h-[460px] overflow-y-auto px-6 py-2">
        {cambiosFiltrados.length === 0 ? (
          <div className="py-10 text-center space-y-1">
            <p className="text-sm font-medium text-oxy-title">
              No hay modificaciones registradas en este período
            </p>
            <p className="text-xs text-oxy-body">
              Cada vez que alguien cambie un precio, cree, oculte o elimine un producto quedará
              registrado aquí automáticamente.
            </p>
          </div>
        ) : (
          cambiosFiltrados.map((ev) => {
            const precioMod = esCambioDePrecio(ev);
            const esCreacion = ev.accion === "PRODUCTO_CREADO";
            const esEliminacion = ev.accion === "PRODUCTO_ELIMINADO";

            const precioAnt =
              typeof ev.detalleJson.precioAnterior === "string"
                ? ev.detalleJson.precioAnterior
                : null;
            const precioNvo =
              typeof ev.detalleJson.precioNuevo === "string" ? ev.detalleJson.precioNuevo : null;
            const ofertaNva =
              typeof ev.detalleJson.precioOfertaNuevo === "string"
                ? ev.detalleJson.precioOfertaNuevo
                : null;

            return (
              <div
                key={ev.id}
                className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      precioMod
                        ? "bg-amber-100 text-amber-700"
                        : esEliminacion
                          ? "bg-red-100 text-red-700"
                          : esCreacion
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-oxy-ice text-oxy-blue"
                    }`}
                  >
                    {precioMod ? (
                      <DollarSign className="h-4 w-4" />
                    ) : esEliminacion ? (
                      <Trash2 className="h-4 w-4" />
                    ) : esCreacion ? (
                      <PackagePlus className="h-4 w-4" />
                    ) : (
                      <Package className="h-4 w-4" />
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-oxy-title">
                        {obtenerNombreProducto(ev)}
                      </p>
                      {precioMod && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                          Cambio de precio
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-oxy-body">{describirCambio(ev)}</p>

                    {/* Detalle explícito Antes → Después cuando cambia un precio */}
                    {precioAnt && precioNvo && (
                      <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/80 px-2.5 py-1 text-xs font-semibold text-amber-900">
                        <span className="line-through opacity-75">${precioAnt}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                        <span>${precioNvo} USD</span>
                        {ofertaNva && (
                          <span className="ml-1 text-emerald-700">(Oferta: ${ofertaNva})</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="pl-11 text-left sm:pl-0 sm:text-right">
                  <p className="text-xs font-medium text-oxy-title">
                    {formatearFechaEc(ev.creadoEn)}
                  </p>
                  <p className="text-[11px] text-oxy-body">
                    {ev.usuarioNombre || "Administrador"}
                    {ev.direccionIp ? ` · IP ${ev.direccionIp}` : ""}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
