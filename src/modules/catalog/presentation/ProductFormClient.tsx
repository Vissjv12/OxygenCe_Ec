"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, MessageCircle, Plus, Save, Search, Trash2, X } from "lucide-react";
import type { ImagenElementoJson } from "@/core/db/schema";
import { ImageUploaderField } from "@/core/media/ImageUploaderField";
import { ProductVisualPlaceholder } from "@/modules/storefront/presentation/ProductVisualPlaceholder";
import type {
  EstadoStockProducto,
  ProductoDetalleCompleto,
  TaxonomiasCatalogo,
} from "../domain/entities";
import { accionGuardarProducto } from "./actions";

interface ProductFormClientProps {
  producto?: ProductoDetalleCompleto | null;
  taxonomias: TaxonomiasCatalogo;
  enModal?: boolean;
  onCerrar?: () => void;
  onGuardado?: (mensaje: string) => void;
}

interface VarianteForm {
  etiqueta: string;
  precioUsd: string;
  disponible: boolean;
}

type SubPestana = "fotos" | "datos" | "textos" | "tamanos";

const infoPestanas: Record<SubPestana, { titulo: string; texto: string }> = {
  fotos: {
    titulo: "Galería del Producto",
    texto:
      "La 1ª foto es la portada fija en el catálogo. La 2ª foto aparece suavemente cuando el cliente pasa el cursor por encima.",
  },
  datos: {
    titulo: "Nombre, Categoría y Precio",
    texto:
      "Define cómo se clasifica el producto en el menú y qué precio verá tu cliente en dólares. Puedes ocultar el precio si prefieres que te consulten.",
  },
  textos: {
    titulo: "Ficha Clínica (4 Desplegables)",
    texto:
      "Estos textos llenan la ventana rápida y los desplegables de Detalles, Beneficios, Modo de Uso e Ingredientes.",
  },
  tamanos: {
    titulo: "Presentaciones / Tamaños",
    texto:
      "Si el producto tiene varios tamaños (ej. 50ml y 250ml), el cliente podrá elegir el suyo antes de escribirte a WhatsApp.",
  },
};

export function ProductFormClient({
  producto,
  taxonomias,
  enModal = false,
  onCerrar,
  onGuardado,
}: ProductFormClientProps) {
  const router = useRouter();
  const [pendiente, iniciarTransicion] = useTransition();
  const [aviso, setAviso] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);
  const [subPestana, setSubPestana] = useState<SubPestana>("datos");
  const [modoPreview, setModoPreview] = useState<"tarjeta" | "modal">("tarjeta");

  const [nombre, setNombre] = useState(producto?.nombre ?? "");
  const [categoriaId, setCategoriaId] = useState(
    producto?.categoriaId ?? taxonomias.categorias[0]?.id ?? ""
  );
  const [lineaId, setLineaId] = useState(producto?.lineaId ?? "");
  const [precioBaseUsd, setPrecioBaseUsd] = useState(producto?.precioBaseUsd ?? "");
  const [precioOfertaUsd, setPrecioOfertaUsd] = useState(producto?.precioOfertaUsd ?? "");
  const [mostrarPrecio, setMostrarPrecio] = useState(producto?.mostrarPrecio ?? true);
  const [estadoStock, setEstadoStock] = useState<EstadoStockProducto>(
    producto?.estadoStock ?? "disponible"
  );
  const [activo, setActivo] = useState(producto?.activo ?? true);
  const [esDestacado, setEsDestacado] = useState(producto?.esDestacado ?? false);
  const [esOferta, setEsOferta] = useState(producto?.esOferta ?? false);

  const [resumenCorto, setResumenCorto] = useState(producto?.resumenCorto ?? "");
  const [detalles, setDetalles] = useState(producto?.detalles ?? "");
  const [beneficios, setBeneficios] = useState(producto?.beneficios ?? "");
  const [modoUso, setModoUso] = useState(producto?.modoUso ?? "");
  const [ingredientesClave, setIngredientesClave] = useState(producto?.ingredientesClave ?? "");
  const [ingredientesCompletos, setIngredientesCompletos] = useState(
    producto?.ingredientesCompletos ?? ""
  );

  const [necesidadIds, setNecesidadIds] = useState<string[]>(producto?.necesidadIds ?? []);
  const [imagenes, setImagenes] = useState<ImagenElementoJson[]>(
    (producto?.imagenes ?? []).map((img, i) => ({
      url: img.url,
      publicIdNube: img.publicIdNube ?? undefined,
      textoAlternativo: img.textoAlternativo ?? undefined,
      ordenVisual: i,
    }))
  );
  const [variantes, setVariantes] = useState<VarianteForm[]>(
    (producto?.variantes ?? []).map((v) => ({
      etiqueta: v.etiqueta,
      precioUsd: v.precioUsd,
      disponible: v.disponible,
    }))
  );

  const lineaNombre = taxonomias.lineas.find((l) => l.id === lineaId)?.nombre ?? null;
  const categoriaNombre =
    taxonomias.categorias.find((c) => c.id === categoriaId)?.nombre ?? "Skincare";

  const pasosCompletos = [
    imagenes.length > 0,
    nombre.trim().length > 1 && Number(precioBaseUsd) > 0,
    resumenCorto.trim().length > 5 || detalles.trim().length > 5,
    variantes.length > 0 || beneficios.trim().length > 3,
  ].filter(Boolean).length;

  const alternarNecesidad = (id: string) => {
    setNecesidadIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const agregarVariante = () => {
    setVariantes((prev) => [
      ...prev,
      { etiqueta: "", precioUsd: precioBaseUsd || "0.00", disponible: true },
    ]);
  };

  const actualizarVariante = (indice: number, cambios: Partial<VarianteForm>) => {
    setVariantes((prev) => prev.map((v, i) => (i === indice ? { ...v, ...cambios } : v)));
  };

  const quitarVariante = (indice: number) => {
    setVariantes((prev) => prev.filter((_, i) => i !== indice));
  };

  const manejarEnvio = (e: React.FormEvent) => {
    e.preventDefault();
    setAviso(null);

    iniciarTransicion(async () => {
      const res = await accionGuardarProducto({
        id: producto?.id,
        sku: producto?.sku ?? null,
        nombre,
        categoriaId,
        lineaId: lineaId || null,
        precioBaseUsd,
        precioOfertaUsd: precioOfertaUsd.trim() ? precioOfertaUsd.trim() : null,
        mostrarPrecio,
        estadoStock,
        activo,
        esDestacado,
        esOferta,
        resumenCorto,
        detalles,
        beneficios,
        modoUso,
        ingredientesClave,
        ingredientesCompletos,
        necesidadIds,
        imagenes: imagenes.map((img, i) => ({
          url: img.url,
          publicIdNube: img.publicIdNube ?? null,
          textoAlternativo: img.textoAlternativo ?? nombre,
          ordenVisual: i,
          esPrincipal: i === 0,
        })),
        variantes: variantes
          .filter((v) => v.etiqueta.trim().length > 0)
          .map((v, i) => ({
            etiqueta: v.etiqueta.trim(),
            precioUsd: v.precioUsd,
            disponible: v.disponible,
            ordenVisual: i,
          })),
      });

      setAviso({ tipo: res.exito ? "ok" : "error", texto: res.mensaje });
      if (res.exito && enModal) {
        onGuardado?.(res.mensaje);
        router.refresh();
        return;
      }
      if (res.exito && !producto?.id && res.productoId) {
        router.push("/admin/productos");
        router.refresh();
      } else if (res.exito) {
        router.refresh();
      }
    });
  };

  return (
    <form onSubmit={manejarEnvio} className="space-y-5">
      {/* Cabecera compacta */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          {!enModal && (
            <Link
              href="/admin/productos"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-oxy-blue hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Volver a Mis Productos</span>
            </Link>
          )}
          <h1 className="mt-1 text-xl font-bold text-oxy-title">
            {producto ? `Editar: ${producto.nombre}` : "Nuevo Producto"}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={pendiente}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-oxy-blue px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-oxy-blue-dark disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{pendiente ? "Guardando..." : "Guardar producto"}</span>
          </button>
          {enModal && onCerrar && (
            <button
              type="button"
              onClick={onCerrar}
              aria-label="Cerrar modal"
              className="cursor-pointer rounded-full border border-slate-200 p-2 text-oxy-body hover:bg-slate-100 hover:text-oxy-title"
            >
              <X className="h-4 w-4" />
            </button>
          )}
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

      {/* Split-Screen Dinámico */}
      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Izquierda: Sub-pestañas limpias estilo menú de configuración */}
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-200">
            {[
              { id: "datos" as const, num: "1", label: "Datos y Precio" },
              { id: "fotos" as const, num: "2", label: `Fotos (${imagenes.length})` },
              { id: "textos" as const, num: "3", label: "Descripción" },
              { id: "tamanos" as const, num: "4", label: `Tamaños (${variantes.length})` },
            ].map((t) => {
              const activa = subPestana === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSubPestana(t.id)}
                  className={`relative flex cursor-pointer items-center gap-2 whitespace-nowrap px-4 py-2.5 text-xs font-semibold transition ${
                    activa ? "text-oxy-blue" : "text-oxy-body hover:text-oxy-title"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold ${
                      activa ? "bg-oxy-blue text-white" : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {t.num}
                  </span>
                  <span>{t.label}</span>
                  {activa && (
                    <span className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-oxy-blue" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Sub-pestaña 1: Datos y Precio */}
          {subPestana === "datos" && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-xs font-semibold text-oxy-title">
                    Nombre del producto *
                  </label>
                  <input
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Moisture Aqua Serum"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-oxy-title">Categoría *</label>
                  <select
                    required
                    value={categoriaId}
                    onChange={(e) => setCategoriaId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
                  >
                    {taxonomias.categorias.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-oxy-title">Línea</label>
                  <select
                    value={lineaId}
                    onChange={(e) => setLineaId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
                  >
                    <option value="">Sin línea específica</option>
                    {taxonomias.lineas.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-oxy-title">
                    Precio principal (USD) *
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    value={precioBaseUsd}
                    onChange={(e) => setPrecioBaseUsd(e.target.value)}
                    placeholder="70.00"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-oxy-title">
                    Precio de oferta (opcional)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={precioOfertaUsd}
                    onChange={(e) => setPrecioOfertaUsd(e.target.value)}
                    placeholder="Vacío si no tiene descuento"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="block text-xs font-semibold text-oxy-title">
                    Disponibilidad
                  </label>
                  <select
                    value={estadoStock}
                    onChange={(e) => setEstadoStock(e.target.value as EstadoStockProducto)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
                  >
                    <option value="disponible">Disponible</option>
                    <option value="pocas_unidades">Pocas unidades</option>
                    <option value="agotado">Agotado</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-2.5 pt-2 sm:grid-cols-2">
                {[
                  { label: "Visible en mi página", val: activo, set: setActivo },
                  { label: "Mostrar precio en dólares", val: mostrarPrecio, set: setMostrarPrecio },
                  { label: "Mostrar en Más Vendidos", val: esDestacado, set: setEsDestacado },
                  { label: "Marcar en Ofertas", val: esOferta, set: setEsOferta },
                ].map((sw) => (
                  <label
                    key={sw.label}
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-semibold text-oxy-title"
                  >
                    <span>{sw.label}</span>
                    <input
                      type="checkbox"
                      checked={sw.val}
                      onChange={(e) => sw.set(e.target.checked)}
                      className="h-4 w-4 accent-oxy-blue"
                    />
                  </label>
                ))}
              </div>

              <div className="space-y-2 pt-2">
                <p className="text-xs font-semibold text-oxy-title">Necesidades de piel</p>
                <div className="flex flex-wrap gap-1.5">
                  {taxonomias.necesidades.map((nec) => {
                    const seleccionada = necesidadIds.includes(nec.id);
                    return (
                      <button
                        key={nec.id}
                        type="button"
                        onClick={() => alternarNecesidad(nec.id)}
                        className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
                          seleccionada
                            ? "bg-oxy-blue text-white"
                            : "border border-slate-200 bg-white text-oxy-body hover:border-oxy-blue"
                        }`}
                      >
                        {nec.nombre}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Sub-pestaña 2: Fotos */}
          {subPestana === "fotos" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <ImageUploaderField
                carpeta="productos"
                imagenes={imagenes}
                onChange={setImagenes}
                maxImagenes={10}
              />
            </div>
          )}

          {/* Sub-pestaña 3: Descripción */}
          {subPestana === "textos" && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-oxy-title">
                  Resumen corto (visible en la ventana rápida)
                </label>
                <textarea
                  rows={2}
                  value={resumenCorto}
                  onChange={(e) => setResumenCorto(e.target.value)}
                  placeholder="Describe en 1 o 2 frases para qué sirve..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-oxy-title outline-none focus:border-oxy-blue"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-oxy-title">Detalles</label>
                  <textarea
                    rows={3}
                    value={detalles}
                    onChange={(e) => setDetalles(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-oxy-title outline-none focus:border-oxy-blue"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-oxy-title">
                    Beneficios (uno por línea)
                  </label>
                  <textarea
                    rows={3}
                    value={beneficios}
                    onChange={(e) => setBeneficios(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-oxy-title outline-none focus:border-oxy-blue"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-oxy-title">Modo de uso</label>
                  <textarea
                    rows={3}
                    value={modoUso}
                    onChange={(e) => setModoUso(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-oxy-title outline-none focus:border-oxy-blue"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-oxy-title">
                    Ingredientes clave
                  </label>
                  <textarea
                    rows={3}
                    value={ingredientesClave}
                    onChange={(e) => setIngredientesClave(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-oxy-title outline-none focus:border-oxy-blue"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-oxy-title">
                  Lista completa de ingredientes (opcional)
                </label>
                <textarea
                  rows={2}
                  value={ingredientesCompletos}
                  onChange={(e) => setIngredientesCompletos(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-oxy-title outline-none focus:border-oxy-blue"
                />
              </div>
            </div>
          )}

          {/* Sub-pestaña 4: Tamaños / Presentaciones */}
          {subPestana === "tamanos" && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-oxy-title">
                  Tamaños disponibles ({variantes.length})
                </p>
                <button
                  type="button"
                  onClick={agregarVariante}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-oxy-blue px-3.5 py-1.5 text-xs font-semibold text-oxy-blue hover:bg-oxy-blue hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Agregar tamaño</span>
                </button>
              </div>

              {variantes.length === 0 ? (
                <p className="text-xs text-oxy-body">
                  Si no agregas tamaños, se mostrará únicamente el precio principal.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {variantes.map((v, idx) => (
                    <div
                      key={idx}
                      className="grid items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12"
                    >
                      <input
                        type="text"
                        value={v.etiqueta}
                        onChange={(e) => actualizarVariante(idx, { etiqueta: e.target.value })}
                        placeholder="Ej. 50ml / 1.69 fl.oz"
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-oxy-title sm:col-span-5"
                      />
                      <input
                        type="text"
                        inputMode="decimal"
                        value={v.precioUsd}
                        onChange={(e) => actualizarVariante(idx, { precioUsd: e.target.value })}
                        placeholder="Precio"
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-oxy-title sm:col-span-3"
                      />
                      <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-oxy-title sm:col-span-3">
                        <input
                          type="checkbox"
                          checked={v.disponible}
                          onChange={(e) => actualizarVariante(idx, { disponible: e.target.checked })}
                          className="h-4 w-4 accent-oxy-blue"
                        />
                        <span>Disponible</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => quitarVariante(idx)}
                        className="justify-self-end cursor-pointer rounded-lg p-1.5 text-red-600 hover:bg-red-50 sm:col-span-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Derecha (Sticky): Explicación dinámica + Vista previa en vivo Tarjeta / Ventana Rápida */}
        <div className="space-y-4 lg:sticky lg:top-28 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-oxy-blue">
                {infoPestanas[subPestana].titulo}
              </p>
              <p className="text-xs leading-relaxed text-oxy-body">
                {infoPestanas[subPestana].texto}
              </p>
            </div>

            {/* Switcher Vista Previa: Tarjeta vs Ventana Rápida */}
            <div className="flex rounded-full bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setModoPreview("tarjeta")}
                className={`flex-1 cursor-pointer rounded-full py-1.5 transition ${
                  modoPreview === "tarjeta" ? "bg-white text-oxy-blue shadow-xs" : "text-oxy-body"
                }`}
              >
                Así se ve en Catálogo
              </button>
              <button
                type="button"
                onClick={() => setModoPreview("modal")}
                className={`flex-1 cursor-pointer rounded-full py-1.5 transition ${
                  modoPreview === "modal" ? "bg-white text-oxy-blue shadow-xs" : "text-oxy-body"
                }`}
              >
                Así se ve al abrirlo
              </button>
            </div>

            {modoPreview === "tarjeta" ? (
              <div className="mx-auto max-w-[230px] space-y-2.5 py-2">
                <div className="relative aspect-square w-full overflow-hidden bg-oxy-surface">
                  {imagenes[0]?.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imagenes[0].url}
                      alt={nombre || "Vista previa"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ProductVisualPlaceholder
                      nombre={nombre || "Tu Producto"}
                      linea={lineaNombre}
                    />
                  )}
                  {estadoStock !== "disponible" && (
                    <span className="absolute left-2.5 top-2.5 bg-[#343434] px-2 py-0.5 text-[10px] text-white">
                      {estadoStock === "agotado" ? "Agotado" : "Pocas unidades"}
                    </span>
                  )}
                  <span className="absolute bottom-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white text-oxy-title shadow-xs">
                    <Search className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-oxy-title">
                    {nombre || "Nombre de tu producto"}
                  </p>
                  <p className="mt-0.5 text-xs text-oxy-body">
                    {mostrarPrecio
                      ? precioBaseUsd
                        ? `$${Number(precioBaseUsd.replace(",", ".") || 0).toFixed(2)}`
                        : "$0.00"
                      : "Consultar precio"}
                  </p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 text-left">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-oxy-blue">
                  {categoriaNombre}
                  {lineaNombre ? ` · ${lineaNombre}` : ""}
                </p>
                <p className="text-base font-medium text-oxy-title">
                  {nombre || "Nombre de tu producto"}
                </p>
                <p className="text-sm font-semibold text-oxy-blue">
                  {mostrarPrecio
                    ? `$${Number((precioOfertaUsd || precioBaseUsd || "0").replace(",", ".") || 0).toFixed(2)} USD`
                    : "Consultar precio"}
                </p>
                <p className="text-xs leading-relaxed text-oxy-body">
                  {resumenCorto || "Aquí aparecerá el resumen corto de tu producto."}
                </p>
                {variantes.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {variantes.map((v, idx) => (
                      <span
                        key={idx}
                        className={`border px-2.5 py-1 text-[10px] ${
                          v.disponible
                            ? "border-oxy-blue text-oxy-title"
                            : "border-slate-200 text-slate-400 line-through"
                        }`}
                      >
                        {v.etiqueta || "Tamaño"}
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex items-center justify-center gap-1.5 rounded-full bg-oxy-blue py-2 text-xs font-medium text-white">
                  <MessageCircle className="h-3.5 w-3.5 text-whatsapp" />
                  <span>Consultar / Pedir por WhatsApp</span>
                </div>
              </div>
            )}

            {/* Medidor visual de ficha completa */}
            <div className="space-y-1.5 border-t border-slate-100 pt-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-oxy-title">Ficha del producto</span>
                <span className="font-bold text-oxy-blue">{pasosCompletos} / 4 completos</span>
              </div>
              <div className="flex gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className={`h-2 flex-1 rounded-full ${
                      i < pasosCompletos ? "bg-oxy-blue" : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
