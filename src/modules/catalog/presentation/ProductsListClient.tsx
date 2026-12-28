"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileSpreadsheet,
  MessageCircle,
  Package,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { ProductVisualPlaceholder } from "@/modules/storefront/presentation/ProductVisualPlaceholder";
import type { ProductoAdminListado, TaxonomiasCatalogo } from "../domain/entities";
import {
  accionAlternarBanderaProducto,
  accionDuplicarProducto,
  accionEliminarProducto,
  accionImportarCsvProductos,
} from "./actions";

interface ProductsListClientProps {
  productos: ProductoAdminListado[];
  taxonomias: TaxonomiasCatalogo;
}

const PLANTILLA_CSV = [
  "nombre,categoria,linea,precio_usd,resumen_corto,detalles,beneficios,modo_uso,ingredientes_clave,presentaciones,destacado,foto_url",
  '"Ejemplo Crema Hidratante O2","Cremas","Skin Barrier","58.00","Crema ligera restauradora con oxígeno puro","Fórmula calmante de uso diario para fortalecer la barrera cutánea.","Hidrata profundamente|Calma rojeces|Textura ligera","Aplicar mañana y noche sobre rostro limpio","Ácido Hialurónico, Ceramidas, Oxígeno Puro","50ml:58.00|100ml:98.00","si",""',
].join("\n");

export function ProductsListClient({ productos, taxonomias }: ProductsListClientProps) {
  const router = useRouter();
  const [pendiente, iniciarTransicion] = useTransition();
  const [busqueda, setBusqueda] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState<"todos" | "visibles" | "ocultos" | "destacados">(
    "todos"
  );
  const [mostrarImportador, setMostrarImportador] = useState(false);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const [seleccionadoId, setSeleccionadoId] = useState<string>(productos[0]?.id ?? "");
  const inputCsvRef = useRef<HTMLInputElement | null>(null);

  const productosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return productos.filter((p) => {
      if (q && !`${p.nombre} ${p.categoriaNombre} ${p.lineaNombre ?? ""}`.toLowerCase().includes(q)) {
        return false;
      }
      if (categoriaFiltro && p.categoriaId !== categoriaFiltro) return false;
      if (estadoFiltro === "visibles" && !p.activo) return false;
      if (estadoFiltro === "ocultos" && p.activo) return false;
      if (estadoFiltro === "destacados" && !p.esDestacado) return false;
      return true;
    });
  }, [productos, busqueda, categoriaFiltro, estadoFiltro]);

  const productoEnfocado =
    productosFiltrados.find((p) => p.id === seleccionadoId) ?? productosFiltrados[0] ?? null;

  const mostrarFeedback = (exito: boolean, texto: string) => {
    setAviso({ tipo: exito ? "ok" : "error", texto });
  };

  const descargarPlantilla = () => {
    const blob = new Blob([`\uFEFF${PLANTILLA_CSV}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "plantilla-productos-oxygenceuticals-ec.csv";
    enlace.click();
    URL.revokeObjectURL(url);
  };

  const manejarArchivoCsv = async (archivo: File) => {
    const texto = await archivo.text();
    iniciarTransicion(async () => {
      const res = await accionImportarCsvProductos(texto);
      mostrarFeedback(res.exito, res.mensaje);
      if (res.exito) {
        setMostrarImportador(false);
        router.refresh();
      }
    });
  };

  const manejarToggle = (
    id: string,
    campo: "activo" | "esDestacado",
    nuevoValor: boolean
  ) => {
    setSeleccionadoId(id);
    iniciarTransicion(async () => {
      const res = await accionAlternarBanderaProducto(id, campo, nuevoValor);
      mostrarFeedback(res.exito, res.mensaje);
      router.refresh();
    });
  };

  const manejarDuplicar = (id: string) => {
    iniciarTransicion(async () => {
      const res = await accionDuplicarProducto(id);
      mostrarFeedback(res.exito, res.mensaje);
      if (res.exito && res.nuevoId) {
        router.push(`/admin/productos/${res.nuevoId}`);
      } else {
        router.refresh();
      }
    });
  };

  const manejarEliminar = (p: ProductoAdminListado) => {
    if (!window.confirm(`¿Seguro que deseas eliminar "${p.nombre}" de tu catálogo?`)) return;
    iniciarTransicion(async () => {
      const res = await accionEliminarProducto(p.id);
      mostrarFeedback(res.exito, res.mensaje);
      router.refresh();
    });
  };

  const visiblesTotal = productos.filter((p) => p.activo).length;

  return (
    <div className="space-y-5">
      {/* Cabecera compacta */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-oxy-title">Mis Productos</h1>
          <p className="text-xs text-oxy-body">
            Pasa el cursor sobre cualquier producto para ver cómo luce en tu página y editarlo al
            instante.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMostrarImportador((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-oxy-blue/40 bg-white px-4 py-2 text-xs font-semibold text-oxy-blue transition hover:bg-oxy-ice"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            <span>Subir desde Excel (CSV)</span>
          </button>

          <Link
            href="/admin/productos/nuevo"
            className="inline-flex items-center gap-1.5 rounded-full bg-oxy-blue px-5 py-2 text-xs font-semibold text-white transition hover:bg-oxy-blue-dark"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Agregar Producto</span>
          </Link>
        </div>
      </div>

      {aviso && (
        <div
          role="alert"
          className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium ${
            aviso.tipo === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {aviso.tipo === "ok" && <CheckCircle2 className="h-4 w-4 shrink-0" />}
          <span>{aviso.texto}</span>
        </div>
      )}

      {/* Panel CSV opcional */}
      {mostrarImportador && (
        <div className="rounded-2xl border-2 border-oxy-blue/25 bg-oxy-ice/60 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-oxy-title">
                Importar lote de productos desde Excel (CSV)
              </h2>
              <p className="text-xs text-oxy-body">
                Descarga la plantilla, llénala en Excel y súbela como CSV UTF-8.
              </p>
            </div>
            <button
              type="button"
              onClick={descargarPlantilla}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-oxy-blue bg-white px-4 py-1.5 text-xs font-semibold text-oxy-blue hover:bg-oxy-blue hover:text-white"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Descargar plantilla</span>
            </button>
          </div>

          <input
            ref={inputCsvRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const archivo = e.target.files?.[0];
              if (archivo) void manejarArchivoCsv(archivo);
              e.target.value = "";
            }}
          />

          <button
            type="button"
            disabled={pendiente}
            onClick={() => inputCsvRef.current?.click()}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-oxy-blue/40 bg-white px-4 py-4 text-xs font-semibold text-oxy-title transition hover:border-oxy-blue"
          >
            <Upload className="h-4 w-4 text-oxy-blue" />
            <span>{pendiente ? "Importando..." : "Elegir archivo CSV (hasta 200 productos)"}</span>
          </button>
        </div>
      )}

      {/* Split-Screen Dinámico */}
      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Izquierda: Filtros + Listado limpio */}
        <div className="space-y-4 lg:col-span-7">
          <div className="grid gap-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:grid-cols-3">
            <div className="relative sm:col-span-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-oxy-body" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar producto..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-3 text-xs text-oxy-title outline-none focus:border-oxy-blue"
              />
            </div>

            <select
              value={categoriaFiltro}
              onChange={(e) => setCategoriaFiltro(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-oxy-title outline-none focus:border-oxy-blue"
            >
              <option value="">Todas las categorías</option>
              {taxonomias.categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>

            <select
              value={estadoFiltro}
              onChange={(e) =>
                setEstadoFiltro(e.target.value as "todos" | "visibles" | "ocultos" | "destacados")
              }
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-oxy-title outline-none focus:border-oxy-blue"
            >
              <option value="todos">Todos ({productos.length})</option>
              <option value="visibles">Solo visibles ({visiblesTotal})</option>
              <option value="ocultos">Solo ocultos</option>
              <option value="destacados">Más Vendidos</option>
            </select>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/90 px-5 py-2.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-oxy-blue">
                Catálogo ({productosFiltrados.length})
              </span>
              <span className="text-[11px] text-oxy-body">Estado y visibilidad rápida</span>
            </div>

            {productosFiltrados.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <Package className="mx-auto h-8 w-8 text-slate-300" />
                <p className="text-sm font-semibold text-oxy-title">Sin resultados</p>
                <p className="text-xs text-oxy-body">Prueba otro filtro o agrega un producto.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {productosFiltrados.map((p) => {
                  const enfocado = productoEnfocado?.id === p.id;
                  return (
                    <div
                      key={p.id}
                      onMouseEnter={() => setSeleccionadoId(p.id)}
                      onClick={() => setSeleccionadoId(p.id)}
                      className={`flex flex-wrap items-center justify-between gap-3 border-l-3 px-4 py-3.5 transition-colors ${
                        enfocado
                          ? "border-l-oxy-blue bg-oxy-ice/45"
                          : "border-l-transparent bg-white hover:bg-slate-50/70"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-oxy-surface">
                          {p.imagenPrincipalUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={p.imagenPrincipalUrl}
                              alt={p.nombre}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <ProductVisualPlaceholder nombre={p.nombre} linea={p.lineaNombre} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/productos/${p.id}`}
                            className={`block truncate text-sm font-semibold ${
                              enfocado ? "text-oxy-blue" : "text-oxy-title"
                            }`}
                          >
                            {p.nombre}
                          </Link>
                          <p className="truncate text-[11px] text-oxy-body">
                            {p.categoriaNombre} · ${Number(p.precioBaseUsd).toFixed(2)} USD
                          </p>
                        </div>
                      </div>

                      {/* Controles compactos estilo menú de opciones */}
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={pendiente}
                          onClick={(e) => {
                            e.stopPropagation();
                            manejarToggle(p.id, "esDestacado", !p.esDestacado);
                          }}
                          title="Más vendido"
                          className={`cursor-pointer rounded-full p-1.5 transition ${
                            p.esDestacado
                              ? "bg-amber-100 text-amber-600"
                              : "text-slate-300 hover:bg-white hover:text-amber-500"
                          }`}
                        >
                          <Star className={`h-4 w-4 ${p.esDestacado ? "fill-amber-500" : ""}`} />
                        </button>

                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            disabled={pendiente}
                            onClick={(e) => {
                              e.stopPropagation();
                              manejarToggle(p.id, "activo", !p.activo);
                            }}
                            className="cursor-pointer rounded p-0.5 text-slate-400 hover:text-oxy-blue"
                          >
                            <ChevronLeft className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={pendiente}
                            onClick={(e) => {
                              e.stopPropagation();
                              manejarToggle(p.id, "activo", !p.activo);
                            }}
                            className="w-16 cursor-pointer text-center"
                          >
                            <span
                              className={`block text-[11px] font-bold ${
                                p.activo ? "text-oxy-blue" : "text-slate-400"
                              }`}
                            >
                              {p.activo ? "Visible" : "Oculto"}
                            </span>
                            <div className="mt-0.5 flex justify-center gap-1">
                              <span
                                className={`h-1 w-5 rounded-full ${
                                  !p.activo ? "bg-slate-400" : "bg-slate-200"
                                }`}
                              />
                              <span
                                className={`h-1 w-5 rounded-full ${
                                  p.activo ? "bg-oxy-blue" : "bg-slate-200"
                                }`}
                              />
                            </div>
                          </button>
                          <button
                            type="button"
                            disabled={pendiente}
                            onClick={(e) => {
                              e.stopPropagation();
                              manejarToggle(p.id, "activo", !p.activo);
                            }}
                            className="cursor-pointer rounded p-0.5 text-slate-400 hover:text-oxy-blue"
                          >
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <Link
                          href={`/admin/productos/${p.id}`}
                          className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-oxy-title transition hover:border-oxy-blue hover:text-oxy-blue"
                        >
                          Editar
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Derecha (Sticky): Vista previa en vivo del producto enfocado */}
        <div className="space-y-4 lg:sticky lg:top-28 lg:col-span-5">
          {productoEnfocado ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-oxy-blue">
                    Así lo ven tus clientes
                  </p>
                  <p className="text-xs text-oxy-body">
                    {productoEnfocado.categoriaNombre}
                    {productoEnfocado.lineaNombre ? ` · ${productoEnfocado.lineaNombre}` : ""}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    productoEnfocado.activo
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {productoEnfocado.activo ? "Publicado" : "Oculto"}
                </span>
              </div>

              {/* Tarjeta real miniatura fiel al Storefront */}
              <div className="mx-auto max-w-[260px] space-y-2.5">
                <div className="relative aspect-square w-full overflow-hidden bg-oxy-surface">
                  {productoEnfocado.imagenPrincipalUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={productoEnfocado.imagenPrincipalUrl}
                      alt={productoEnfocado.nombre}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ProductVisualPlaceholder
                      nombre={productoEnfocado.nombre}
                      linea={productoEnfocado.lineaNombre}
                    />
                  )}
                  {productoEnfocado.estadoStock !== "disponible" && (
                    <span className="absolute left-2.5 top-2.5 bg-[#343434] px-2 py-0.5 text-[10px] font-medium text-white">
                      {productoEnfocado.estadoStock === "agotado" ? "Agotado" : "Pocas unidades"}
                    </span>
                  )}
                  <span className="absolute bottom-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white text-oxy-title shadow-xs">
                    <Search className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-oxy-title">{productoEnfocado.nombre}</p>
                  <p className="mt-0.5 text-xs text-oxy-body">
                    {productoEnfocado.mostrarPrecio
                      ? `$${Number(productoEnfocado.precioOfertaUsd ?? productoEnfocado.precioBaseUsd).toFixed(2)} USD`
                      : "Consultar precio"}
                  </p>
                </div>
                <div className="flex items-center justify-center gap-1.5 rounded-full bg-oxy-blue py-2 text-[11px] font-medium text-white">
                  <MessageCircle className="h-3.5 w-3.5 text-whatsapp" />
                  <span>Consultar por WhatsApp</span>
                </div>
              </div>

              {/* Acciones rápidas del producto enfocado */}
              <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-4">
                <Link
                  href={`/admin/productos/${productoEnfocado.id}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-oxy-blue py-2 text-xs font-semibold text-white hover:bg-oxy-blue-dark"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Editar</span>
                </Link>
                <button
                  type="button"
                  disabled={pendiente}
                  onClick={() => manejarDuplicar(productoEnfocado.id)}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white py-2 text-xs font-semibold text-oxy-title hover:bg-oxy-ice"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Duplicar</span>
                </button>
                <button
                  type="button"
                  disabled={pendiente}
                  onClick={() => manejarEliminar(productoEnfocado)}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Borrar</span>
                </button>
              </div>

              {/* Barra visual de calidad de ficha */}
              <div className="space-y-1.5 border-t border-slate-100 pt-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-oxy-body">Fotos cargadas</span>
                  <span className="font-semibold text-oxy-title">
                    {productoEnfocado.totalImagenes} foto(s) · {productoEnfocado.totalVariantes}{" "}
                    tamaño(s)
                  </span>
                </div>
                <div className="flex gap-1">
                  <span
                    className={`h-1.5 flex-1 rounded-full ${
                      productoEnfocado.totalImagenes >= 1 ? "bg-oxy-blue" : "bg-slate-200"
                    }`}
                  />
                  <span
                    className={`h-1.5 flex-1 rounded-full ${
                      productoEnfocado.totalImagenes >= 2 ? "bg-oxy-blue" : "bg-slate-200"
                    }`}
                  />
                  <span
                    className={`h-1.5 flex-1 rounded-full ${
                      Number(productoEnfocado.precioBaseUsd) > 0 ? "bg-oxy-blue" : "bg-slate-200"
                    }`}
                  />
                  <span
                    className={`h-1.5 flex-1 rounded-full ${
                      productoEnfocado.activo ? "bg-emerald-500" : "bg-slate-200"
                    }`}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-oxy-body">
              Selecciona un producto de la lista para ver su vista previa en vivo.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
