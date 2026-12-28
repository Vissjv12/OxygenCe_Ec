"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FolderKanban,
  Layers,
  Loader2,
  Package,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { ProductVisualPlaceholder } from "@/modules/storefront/presentation/ProductVisualPlaceholder";
import type {
  EstadoStockProducto,
  ProductoAdminListado,
  ProductoDetalleCompleto,
  TaxonomiasCatalogo,
} from "../domain/entities";
import {
  accionActualizarLoteProductos,
  accionAlternarBanderaProducto,
  accionDuplicarProducto,
  accionEliminarLoteProductos,
  accionEliminarProducto,
  accionImportarCsvProductos,
  accionObtenerProductoModal,
} from "./actions";
import { BulkAddProductsModal } from "./BulkAddProductsModal";
import { ProductFormClient } from "./ProductFormClient";

interface ProductsListClientProps {
  productos: ProductoAdminListado[];
  taxonomias: TaxonomiasCatalogo;
}

type ModoAgrupacion = "ninguno" | "categoria" | "linea";

const PLANTILLA_CSV = [
  "nombre,categoria,linea,precio_usd,resumen_corto,detalles,beneficios,modo_uso,ingredientes_clave,presentaciones,destacado,foto_url",
  '"Ejemplo Crema Hidratante O2","Cremas","Skin Barrier","58.00","Crema ligera restauradora con oxígeno puro","Fórmula calmante de uso diario para fortalecer la barrera cutánea.","Hidrata profundamente|Calma rojeces|Textura ligera","Aplicar mañana y noche sobre rostro limpio","Ácido Hialurónico, Ceramidas, Oxígeno Puro","50ml:58.00|100ml:98.00","si",""',
].join("\n");

export function ProductsListClient({ productos, taxonomias }: ProductsListClientProps) {
  const router = useRouter();
  const [pendiente, iniciarTransicion] = useTransition();

  // Filtros y agrupación
  const [busqueda, setBusqueda] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("");
  const [lineaFiltro, setLineaFiltro] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState<"todos" | "visibles" | "ocultos" | "destacados">(
    "todos"
  );
  const [agruparPor, setAgruparPor] = useState<ModoAgrupacion>("ninguno");
  const [gruposColapsados, setGruposColapsados] = useState<Record<string, boolean>>({});

  // Selección múltiple (lote)
  const [seleccionados, setSeleccionados] = useState<string[]>([]);
  const [categoriaLote, setCategoriaLote] = useState("");
  const [lineaLote, setLineaLote] = useState("");
  const [stockLote, setStockLote] = useState<EstadoStockProducto | "">("");

  // Modales y feedback
  const [mostrarImportador, setMostrarImportador] = useState(false);
  const [modalVariosAbierto, setModalVariosAbierto] = useState(false);
  const [modalProductoAbierto, setModalProductoAbierto] = useState(false);
  const [productoModal, setProductoModal] = useState<ProductoDetalleCompleto | null>(null);
  const [cargandoModal, setCargandoModal] = useState(false);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  const inputCsvRef = useRef<HTMLInputElement | null>(null);

  const productosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return productos.filter((p) => {
      if (q && !`${p.nombre} ${p.categoriaNombre} ${p.lineaNombre ?? ""}`.toLowerCase().includes(q)) {
        return false;
      }
      if (categoriaFiltro && p.categoriaId !== categoriaFiltro) return false;
      if (lineaFiltro && (p.lineaId ?? "") !== lineaFiltro) return false;
      if (estadoFiltro === "visibles" && !p.activo) return false;
      if (estadoFiltro === "ocultos" && p.activo) return false;
      if (estadoFiltro === "destacados" && !p.esDestacado) return false;
      return true;
    });
  }, [productos, busqueda, categoriaFiltro, lineaFiltro, estadoFiltro]);

  const grupos = useMemo(() => {
    if (agruparPor === "ninguno") {
      return [{ clave: "todos", titulo: "Todos los productos", items: productosFiltrados }];
    }

    const mapa = new Map<string, ProductoAdminListado[]>();
    for (const p of productosFiltrados) {
      const clave =
        agruparPor === "categoria"
          ? p.categoriaNombre
          : p.lineaNombre
            ? `Línea ${p.lineaNombre}`
            : "Sin línea asignada";
      const lista = mapa.get(clave) ?? [];
      lista.push(p);
      mapa.set(clave, lista);
    }

    return Array.from(mapa.entries()).map(([titulo, items]) => ({
      clave: titulo,
      titulo,
      items,
    }));
  }, [productosFiltrados, agruparPor]);

  const setSeleccionadosSet = useMemo(() => new Set(seleccionados), [seleccionados]);
  const todosFiltradosSeleccionados =
    productosFiltrados.length > 0 &&
    productosFiltrados.every((p) => setSeleccionadosSet.has(p.id));

  const alternarSeleccionUno = (id: string) => {
    setSeleccionados((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const alternarSeleccionGrupo = (items: ProductoAdminListado[]) => {
    const idsGrupo = items.map((i) => i.id);
    const todosMarcados = idsGrupo.every((id) => setSeleccionadosSet.has(id));
    if (todosMarcados) {
      setSeleccionados((prev) => prev.filter((id) => !idsGrupo.includes(id)));
    } else {
      setSeleccionados((prev) => Array.from(new Set([...prev, ...idsGrupo])));
    }
  };

  const alternarSeleccionTodos = () => {
    if (todosFiltradosSeleccionados) {
      setSeleccionados([]);
    } else {
      setSeleccionados(productosFiltrados.map((p) => p.id));
    }
  };

  const mostrarFeedback = (exito: boolean, texto: string) => {
    setAviso({ tipo: exito ? "ok" : "error", texto });
  };

  // Abrir Modal Individual (Crear o Editar sin salir de la tabla)
  const abrirModalNuevo = () => {
    setProductoModal(null);
    setModalProductoAbierto(true);
  };

  const abrirModalEditar = async (id: string) => {
    setCargandoModal(true);
    setModalProductoAbierto(true);
    setProductoModal(null);
    try {
      const detalle = await accionObtenerProductoModal(id);
      if (!detalle) {
        setModalProductoAbierto(false);
        mostrarFeedback(false, "No pudimos abrir el producto.");
        return;
      }
      setProductoModal(detalle);
    } finally {
      setCargandoModal(false);
    }
  };

  const cerrarModalProducto = () => {
    setModalProductoAbierto(false);
    setProductoModal(null);
  };

  // Acciones individuales
  const manejarToggle = (id: string, campo: "activo" | "esDestacado", nuevoValor: boolean) => {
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
      router.refresh();
      if (res.exito && res.nuevoId) {
        void abrirModalEditar(res.nuevoId);
      }
    });
  };

  const manejarEliminarUno = (p: ProductoAdminListado) => {
    if (!window.confirm(`¿Seguro que deseas eliminar "${p.nombre}" de tu catálogo?`)) return;
    iniciarTransicion(async () => {
      const res = await accionEliminarProducto(p.id);
      mostrarFeedback(res.exito, res.mensaje);
      setSeleccionados((prev) => prev.filter((id) => id !== p.id));
      router.refresh();
    });
  };

  // Acciones en lote (ACID)
  const ejecutarLote = (
    cambios: Parameters<typeof accionActualizarLoteProductos>[1],
    limpiarSeleccion = false
  ) => {
    if (seleccionados.length === 0) return;
    iniciarTransicion(async () => {
      const res = await accionActualizarLoteProductos(seleccionados, cambios);
      mostrarFeedback(res.exito, res.mensaje);
      if (res.exito && limpiarSeleccion) {
        setSeleccionados([]);
      }
      setCategoriaLote("");
      setLineaLote("");
      setStockLote("");
      router.refresh();
    });
  };

  const eliminarSeleccionados = () => {
    if (seleccionados.length === 0) return;
    if (
      !window.confirm(
        `¿Seguro que deseas eliminar permanentemente ${seleccionados.length} producto(s) seleccionado(s)?`
      )
    ) {
      return;
    }

    iniciarTransicion(async () => {
      const res = await accionEliminarLoteProductos(seleccionados);
      mostrarFeedback(res.exito, res.mensaje);
      if (res.exito) setSeleccionados([]);
      router.refresh();
    });
  };

  // CSV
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

  const visiblesTotal = productos.filter((p) => p.activo).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-oxy-title sm:text-3xl">
            Mis Productos <span className="text-oxy-blue">({productos.length})</span>
          </h1>
          <p className="mt-1 text-sm text-oxy-body">
            Administra individualmente en modal, agrupa por categoría/línea o selecciona varios para
            editarlos en lote.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMostrarImportador((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-oxy-title transition hover:border-emerald-500 hover:text-emerald-700"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            <span>Excel (CSV)</span>
          </button>

          <button
            type="button"
            onClick={() => setModalVariosAbierto(true)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-violet-300 bg-violet-50 px-4 py-2.5 text-sm font-semibold text-violet-700 transition hover:bg-violet-600 hover:text-white"
          >
            <Layers className="h-4 w-4" />
            <span>Agregar varios</span>
          </button>

          <button
            type="button"
            onClick={abrirModalNuevo}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-oxy-blue px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-oxy-blue-dark"
          >
            <Plus className="h-4 w-4" />
            <span>Nuevo producto</span>
          </button>
        </div>
      </div>

      {/* Feedback */}
      {aviso && (
        <div
          role="alert"
          className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium ${
            aviso.tipo === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <div className="flex items-center gap-2">
            {aviso.tipo === "ok" && <CheckCircle2 className="h-4 w-4 shrink-0" />}
            <span>{aviso.texto}</span>
          </div>
          <button
            type="button"
            onClick={() => setAviso(null)}
            className="cursor-pointer opacity-70 hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Panel CSV */}
      {mostrarImportador && (
        <div className="rounded-2xl border-2 border-oxy-blue/25 bg-oxy-ice/60 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-oxy-title">
                Carga masiva desde Excel (CSV UTF-8)
              </h2>
              <p className="text-xs text-oxy-body">
                Descarga la plantilla, llénala con tus productos y súbela aquí (hasta 200 por lote).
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
            <span>{pendiente ? "Importando archivo..." : "Elegir archivo CSV desde mi equipo"}</span>
          </button>
        </div>
      )}

      {/* Barra de búsqueda, filtros y agrupación */}
      <div className="grid gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-oxy-body" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar producto por nombre, categoría o línea..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-oxy-title outline-none focus:border-oxy-blue"
          />
        </div>

        <select
          value={categoriaFiltro}
          onChange={(e) => setCategoriaFiltro(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-oxy-title outline-none focus:border-oxy-blue"
        >
          <option value="">Categoría: Todas</option>
          {taxonomias.categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>

        <select
          value={lineaFiltro}
          onChange={(e) => setLineaFiltro(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-oxy-title outline-none focus:border-oxy-blue"
        >
          <option value="">Línea: Todas</option>
          {taxonomias.lineas.map((l) => (
            <option key={l.id} value={l.id}>
              {l.nombre}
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
          <option value="todos">Estado: Todos ({productos.length})</option>
          <option value="visibles">Solo visibles ({visiblesTotal})</option>
          <option value="ocultos">Solo ocultos</option>
          <option value="destacados">Solo Más Vendidos</option>
        </select>

        <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5">
          <FolderKanban className="h-3.5 w-3.5 shrink-0 text-oxy-blue" />
          <select
            value={agruparPor}
            onChange={(e) => setAgruparPor(e.target.value as ModoAgrupacion)}
            className="w-full bg-transparent text-xs font-semibold text-oxy-title outline-none"
          >
            <option value="ninguno">Sin agrupar</option>
            <option value="categoria">Agrupar: Categoría</option>
            <option value="linea">Agrupar: Línea</option>
          </select>
        </div>
      </div>

      {/* BARRA DE ACCIONES EN LOTE (Aparece cuando seleccionas 1 o más productos) */}
      {seleccionados.length > 0 && (
        <div className="sticky top-16 lg:top-4 z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-oxy-blue bg-oxy-blue px-5 py-3.5 text-white shadow-lg">
          <div className="flex items-center gap-2.5 text-xs font-semibold">
            <span className="rounded-full bg-white px-2.5 py-0.5 text-oxy-blue">
              {seleccionados.length}
            </span>
            <span>producto(s) seleccionado(s)</span>
            <button
              type="button"
              onClick={() => setSeleccionados([])}
              className="cursor-pointer underline opacity-85 hover:opacity-100"
            >
              Deseleccionar
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              disabled={pendiente}
              onClick={() => ejecutarLote({ activo: true })}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 font-semibold hover:bg-white/25"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Mostrar</span>
            </button>

            <button
              type="button"
              disabled={pendiente}
              onClick={() => ejecutarLote({ activo: false })}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 font-semibold hover:bg-white/25"
            >
              <EyeOff className="h-3.5 w-3.5" />
              <span>Ocultar</span>
            </button>

            <button
              type="button"
              disabled={pendiente}
              onClick={() => ejecutarLote({ esDestacado: true })}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/15 px-3 py-1.5 font-semibold hover:bg-white/25"
            >
              <Star className="h-3.5 w-3.5" />
              <span>Destacar</span>
            </button>

            {/* Mover de categoría en lote */}
            <select
              value={categoriaLote}
              disabled={pendiente}
              onChange={(e) => {
                const val = e.target.value;
                setCategoriaLote(val);
                if (val) ejecutarLote({ categoriaId: val });
              }}
              className="cursor-pointer rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-oxy-title outline-none"
            >
              <option value="">Mover a categoría...</option>
              {taxonomias.categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>

            {/* Mover de línea en lote */}
            <select
              value={lineaLote}
              disabled={pendiente}
              onChange={(e) => {
                const val = e.target.value;
                setLineaLote(val);
                if (val) ejecutarLote({ lineaId: val === "__ninguna__" ? null : val });
              }}
              className="cursor-pointer rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-oxy-title outline-none"
            >
              <option value="">Asignar línea...</option>
              <option value="__ninguna__">Sin línea</option>
              {taxonomias.lineas.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.nombre}
                </option>
              ))}
            </select>

            {/* Cambiar stock en lote */}
            <select
              value={stockLote}
              disabled={pendiente}
              onChange={(e) => {
                const val = e.target.value as EstadoStockProducto | "";
                setStockLote(val);
                if (val) ejecutarLote({ estadoStock: val });
              }}
              className="cursor-pointer rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-oxy-title outline-none"
            >
              <option value="">Disponibilidad...</option>
              <option value="disponible">Disponible</option>
              <option value="pocas_unidades">Pocas unidades</option>
              <option value="agotado">Agotado</option>
            </select>

            <button
              type="button"
              disabled={pendiente}
              onClick={eliminarSeleccionados}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-red-500 px-3.5 py-1.5 font-semibold text-white hover:bg-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Eliminar</span>
            </button>
          </div>
        </div>
      )}

      {/* TABLA ANCHA COMPLETA (Con soporte de grupos colapsables) */}
      {productosFiltrados.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-14 text-center space-y-3">
          <Package className="mx-auto h-10 w-10 text-slate-300" />
          <p className="text-base font-semibold text-oxy-title">No encontramos productos</p>
          <p className="text-xs text-oxy-body">
            Prueba cambiar los filtros o agrega productos individualmente o por grupo.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {grupos.map((grupo) => {
            const colapsado = Boolean(gruposColapsados[grupo.clave]);
            const todoGrupoMarcado =
              grupo.items.length > 0 && grupo.items.every((i) => setSeleccionadosSet.has(i.id));

            return (
              <div
                key={grupo.clave}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                {agruparPor !== "ninguno" && (
                  <div className="flex items-center justify-between border-b border-slate-200 bg-oxy-ice/60 px-5 py-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={todoGrupoMarcado}
                        onChange={() => alternarSeleccionGrupo(grupo.items)}
                        className="h-4 w-4 accent-oxy-blue cursor-pointer"
                        aria-label={`Seleccionar grupo ${grupo.titulo}`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setGruposColapsados((prev) => ({
                            ...prev,
                            [grupo.clave]: !colapsado,
                          }))
                        }
                        className="inline-flex cursor-pointer items-center gap-2 text-sm font-bold text-oxy-blue"
                      >
                        {colapsado ? (
                          <ChevronRight className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                        <span>{grupo.titulo}</span>
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-oxy-title">
                          {grupo.items.length}
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {!colapsado && (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[780px] text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-oxy-body">
                          <th className="w-12 py-3 pl-5 pr-2">
                            {agruparPor === "ninguno" && (
                              <input
                                type="checkbox"
                                checked={todosFiltradosSeleccionados}
                                onChange={alternarSeleccionTodos}
                                className="h-4 w-4 accent-oxy-blue cursor-pointer"
                                aria-label="Seleccionar todos"
                              />
                            )}
                          </th>
                          <th className="py-3 px-3">Producto</th>
                          <th className="py-3 px-3">Categoría / Línea</th>
                          <th className="py-3 px-3">Precio USD</th>
                          <th className="py-3 px-3">Disponibilidad</th>
                          <th className="py-3 px-3 text-center">Destacado</th>
                          <th className="py-3 px-3 text-center">Estado</th>
                          <th className="py-3 pl-3 pr-5 text-right">Acciones</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {grupo.items.map((p) => {
                          const marcado = setSeleccionadosSet.has(p.id);
                          return (
                            <tr
                              key={p.id}
                              className={`transition-colors ${
                                marcado ? "bg-oxy-ice/55" : "hover:bg-slate-50/80"
                              }`}
                            >
                              <td className="py-3 pl-5 pr-2">
                                <input
                                  type="checkbox"
                                  checked={marcado}
                                  onChange={() => alternarSeleccionUno(p.id)}
                                  className="h-4 w-4 accent-oxy-blue cursor-pointer"
                                  aria-label={`Seleccionar ${p.nombre}`}
                                />
                              </td>

                              <td className="py-3 px-3">
                                <button
                                  type="button"
                                  onClick={() => void abrirModalEditar(p.id)}
                                  className="flex cursor-pointer items-center gap-3 text-left group"
                                >
                                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-oxy-surface">
                                    {p.imagenPrincipalUrl ? (
                                      // eslint-disable-next-line @next/next/no-img-element
                                      <img
                                        src={p.imagenPrincipalUrl}
                                        alt={p.nombre}
                                        className="h-full w-full object-cover"
                                      />
                                    ) : (
                                      <ProductVisualPlaceholder
                                        nombre={p.nombre}
                                        linea={p.lineaNombre}
                                      />
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="font-semibold text-oxy-title group-hover:text-oxy-blue">
                                      {p.nombre}
                                    </p>
                                    <p className="text-xs text-oxy-body">
                                      {p.totalImagenes} foto(s) · {p.totalVariantes} tamaño(s)
                                    </p>
                                  </div>
                                </button>
                              </td>

                              <td className="py-3 px-3 text-xs">
                                <p className="font-medium text-oxy-title">{p.categoriaNombre}</p>
                                <p className="text-oxy-body">{p.lineaNombre ?? "—"}</p>
                              </td>

                              <td className="py-3 px-3 text-xs">
                                <p className="font-bold text-oxy-blue">
                                  ${Number(p.precioBaseUsd).toFixed(2)}
                                </p>
                                {p.precioOfertaUsd && (
                                  <p className="text-[11px] font-semibold text-emerald-700">
                                    Oferta: ${Number(p.precioOfertaUsd).toFixed(2)}
                                  </p>
                                )}
                                {!p.mostrarPrecio && (
                                  <p className="text-[11px] text-oxy-body">Precio oculto</p>
                                )}
                              </td>

                              <td className="py-3 px-3 text-xs">
                                <span
                                  className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                    p.estadoStock === "agotado"
                                      ? "bg-slate-800 text-white"
                                      : p.estadoStock === "pocas_unidades"
                                        ? "bg-amber-100 text-amber-800"
                                        : "bg-oxy-ice text-oxy-blue"
                                  }`}
                                >
                                  {p.estadoStock === "agotado"
                                    ? "Agotado"
                                    : p.estadoStock === "pocas_unidades"
                                      ? "Pocas unidades"
                                      : "Disponible"}
                                </span>
                              </td>

                              <td className="py-3 px-3 text-center">
                                <button
                                  type="button"
                                  disabled={pendiente}
                                  onClick={() => manejarToggle(p.id, "esDestacado", !p.esDestacado)}
                                  title="Marcar en Más Vendidos"
                                  className={`cursor-pointer rounded-full p-1.5 transition ${
                                    p.esDestacado
                                      ? "bg-amber-100 text-amber-600"
                                      : "text-slate-300 hover:bg-slate-100 hover:text-amber-500"
                                  }`}
                                >
                                  <Star
                                    className={`h-4 w-4 ${p.esDestacado ? "fill-amber-500" : ""}`}
                                  />
                                </button>
                              </td>

                              <td className="py-3 px-3 text-center">
                                <button
                                  type="button"
                                  disabled={pendiente}
                                  onClick={() => manejarToggle(p.id, "activo", !p.activo)}
                                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                                    p.activo
                                      ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                      : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                                  }`}
                                >
                                  {p.activo ? (
                                    <Eye className="h-3.5 w-3.5" />
                                  ) : (
                                    <EyeOff className="h-3.5 w-3.5" />
                                  )}
                                  <span>{p.activo ? "Visible" : "Oculto"}</span>
                                </button>
                              </td>

                              <td className="py-3 pl-3 pr-5 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => void abrirModalEditar(p.id)}
                                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-oxy-title hover:border-oxy-blue hover:text-oxy-blue"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                    <span>Editar</span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={pendiente}
                                    onClick={() => manejarDuplicar(p.id)}
                                    className="cursor-pointer rounded-lg border border-slate-200 bg-white p-1.5 text-oxy-body hover:bg-slate-100 hover:text-oxy-title"
                                    title="Duplicar producto"
                                  >
                                    <Copy className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={pendiente}
                                    onClick={() => manejarEliminarUno(p)}
                                    className="cursor-pointer rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50"
                                    title="Eliminar producto"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL INDIVIDUAL DE PRODUCTO (Crear o Editar sin salir de la tabla) */}
      {modalProductoAbierto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) cerrarModalProducto();
          }}
        >
          <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-[#f6f8fb] p-5 shadow-2xl sm:p-7">
            {cargandoModal ? (
              <div className="flex flex-col items-center justify-center gap-3 py-20 text-oxy-blue">
                <Loader2 className="h-7 w-7 animate-spin" />
                <p className="text-sm font-medium">Cargando producto...</p>
              </div>
            ) : (
              <ProductFormClient
                key={productoModal?.id ?? "nuevo-modal"}
                producto={productoModal}
                taxonomias={taxonomias}
                enModal
                onCerrar={cerrarModalProducto}
                onGuardado={(msg) => {
                  cerrarModalProducto();
                  mostrarFeedback(true, msg);
                  router.refresh();
                }}
              />
            )}
          </div>
        </div>
      )}

      {/* MODAL AGREGAR VARIOS PRODUCTOS POR GRUPO */}
      {modalVariosAbierto && (
        <BulkAddProductsModal
          taxonomias={taxonomias}
          onCerrar={() => setModalVariosAbierto(false)}
          onGuardado={(msg) => {
            setModalVariosAbierto(false);
            mostrarFeedback(true, msg);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
