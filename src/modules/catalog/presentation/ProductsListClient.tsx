"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Package,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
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

  return (
    <div className="space-y-5">
      {/* Cabecera y botones principales */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-oxy-title">Mis Productos</h1>
          <p className="mt-1 text-sm text-oxy-body">
            Administra fotos, descripciones, precios en dólares y qué productos se muestran en tu
            página.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMostrarImportador((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-[25px] border border-oxy-blue bg-white px-5 py-2.5 text-sm font-semibold text-oxy-blue transition hover:bg-oxy-ice"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Subir desde Excel (CSV)</span>
          </button>

          <Link
            href="/admin/productos/nuevo"
            className="inline-flex items-center gap-2 rounded-[25px] bg-oxy-blue px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-oxy-blue-dark"
          >
            <Plus className="h-4 w-4" />
            <span>Agregar nuevo producto</span>
          </Link>
        </div>
      </div>

      {/* Feedback */}
      {aviso && (
        <div
          role="alert"
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            aviso.tipo === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {aviso.tipo === "ok" && <CheckCircle2 className="h-4 w-4 shrink-0" />}
          <span>{aviso.texto}</span>
        </div>
      )}

      {/* Panel desplegable de Importación Masiva */}
      {mostrarImportador && (
        <div className="rounded-2xl border-2 border-oxy-blue/25 bg-oxy-ice/60 p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-oxy-title">
                Cargar varios productos desde Excel (archivo CSV)
              </h2>
              <p className="text-xs text-oxy-body max-w-2xl">
                Descarga la plantilla de ejemplo, llénala en Excel o Google Sheets con tus
                productos, guárdala como <strong>CSV (UTF-8)</strong> y súbela aquí. Si alguna fila
                tiene un error, te avisaremos exactamente cuál corregir sin mezclar datos incompletos.
              </p>
            </div>
            <button
              type="button"
              onClick={descargarPlantilla}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-oxy-blue bg-white px-4 py-2 text-xs font-semibold text-oxy-blue hover:bg-oxy-blue hover:text-white"
            >
              <Download className="h-4 w-4" />
              <span>Descargar plantilla de ejemplo</span>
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
            className="flex w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-oxy-blue/40 bg-white px-4 py-6 text-center transition hover:border-oxy-blue disabled:opacity-60"
          >
            <Upload className="h-5 w-5 text-oxy-blue" />
            <span className="text-sm font-semibold text-oxy-title">
              {pendiente ? "Importando productos..." : "Haz clic aquí para elegir tu archivo CSV"}
            </span>
            <span className="text-xs text-oxy-body">Hasta 200 productos por archivo</span>
          </button>
        </div>
      )}

      {/* Barra de búsqueda y filtros */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-oxy-body" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar producto por nombre, categoría o línea..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-oxy-title outline-none focus:border-oxy-blue"
          />
        </div>

        <select
          value={categoriaFiltro}
          onChange={(e) => setCategoriaFiltro(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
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
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
        >
          <option value="todos">Todos los estados ({productos.length})</option>
          <option value="visibles">Solo visibles</option>
          <option value="ocultos">Solo ocultos</option>
          <option value="destacados">Solo Más Vendidos</option>
        </select>
      </div>

      {/* Lista visual de productos */}
      {productosFiltrados.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-3">
          <Package className="mx-auto h-10 w-10 text-slate-300" />
          <p className="text-base font-semibold text-oxy-title">No se encontraron productos</p>
          <p className="text-sm text-oxy-body">
            Prueba cambiar los filtros o agrega un nuevo producto a tu catálogo.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {productosFiltrados.map((p) => (
            <div
              key={p.id}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-oxy-blue/40 sm:flex-row sm:items-center sm:justify-between"
            >
              {/* Foto + Info principal */}
              <div className="flex items-center gap-4 min-w-0">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-oxy-surface flex items-center justify-center">
                  {p.imagenPrincipalUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.imagenPrincipalUrl}
                      alt={p.nombre}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Package className="h-6 w-6 text-slate-400" />
                  )}
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/productos/${p.id}`}
                      className="truncate text-base font-bold text-oxy-title hover:text-oxy-blue"
                    >
                      {p.nombre}
                    </Link>
                    {p.estadoStock === "agotado" && (
                      <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        Agotado
                      </span>
                    )}
                    {p.estadoStock === "pocas_unidades" && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                        Pocas unidades
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-oxy-body">
                    {p.categoriaNombre}
                    {p.lineaNombre ? ` · Línea ${p.lineaNombre}` : ""}
                    {` · ${p.totalImagenes} foto(s)`}
                    {p.totalVariantes > 0 ? ` · ${p.totalVariantes} presentación(es)` : ""}
                  </p>

                  <div className="flex items-center gap-2 text-sm font-bold text-oxy-blue">
                    <span>${Number(p.precioBaseUsd).toFixed(2)} USD</span>
                    {p.precioOfertaUsd && (
                      <span className="text-xs font-semibold text-emerald-700">
                        (Oferta: ${Number(p.precioOfertaUsd).toFixed(2)})
                      </span>
                    )}
                    {!p.mostrarPrecio && (
                      <span className="text-xs font-normal text-oxy-body">
                        · Precio oculto (Consultar)
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Controles rápidos y acciones */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={pendiente}
                  onClick={() => manejarToggle(p.id, "esDestacado", !p.esDestacado)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    p.esDestacado
                      ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                  title="Mostrar en Más Vendidos"
                >
                  <Star className={`h-3.5 w-3.5 ${p.esDestacado ? "fill-amber-500 text-amber-500" : ""}`} />
                  <span>{p.esDestacado ? "Más vendido" : "Normal"}</span>
                </button>

                <button
                  type="button"
                  disabled={pendiente}
                  onClick={() => manejarToggle(p.id, "activo", !p.activo)}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    p.activo
                      ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                  }`}
                >
                  {p.activo ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  <span>{p.activo ? "Visible" : "Oculto"}</span>
                </button>

                <Link
                  href={`/admin/productos/${p.id}`}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-oxy-title hover:bg-oxy-ice hover:text-oxy-blue"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Editar</span>
                </Link>

                <button
                  type="button"
                  disabled={pendiente}
                  onClick={() => manejarDuplicar(p.id)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-oxy-body hover:bg-slate-100 hover:text-oxy-title"
                  title="Crear una copia para editar rápido"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Duplicar</span>
                </button>

                <button
                  type="button"
                  disabled={pendiente}
                  onClick={() => manejarEliminar(p)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  title="Eliminar producto"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
