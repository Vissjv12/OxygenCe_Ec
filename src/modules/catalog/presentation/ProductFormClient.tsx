"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Plus, Save, Trash2 } from "lucide-react";
import type { ImagenElementoJson } from "@/core/db/schema";
import { ImageUploaderField } from "@/core/media/ImageUploaderField";
import type {
  EstadoStockProducto,
  ProductoDetalleCompleto,
  TaxonomiasCatalogo,
} from "../domain/entities";
import { accionGuardarProducto } from "./actions";

interface ProductFormClientProps {
  producto?: ProductoDetalleCompleto | null;
  taxonomias: TaxonomiasCatalogo;
}

interface VarianteForm {
  etiqueta: string;
  precioUsd: string;
  disponible: boolean;
}

export function ProductFormClient({ producto, taxonomias }: ProductFormClientProps) {
  const router = useRouter();
  const [pendiente, iniciarTransicion] = useTransition();
  const [aviso, setAviso] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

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
      if (res.exito && !producto?.id && res.productoId) {
        router.push("/admin/productos");
        router.refresh();
      } else if (res.exito) {
        router.refresh();
      }
    });
  };

  return (
    <form onSubmit={manejarEnvio} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/productos"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-oxy-blue hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Volver a Mis Productos</span>
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-oxy-title">
            {producto ? `Editar: ${producto.nombre}` : "Agregar nuevo producto"}
          </h1>
        </div>

        <button
          type="submit"
          disabled={pendiente}
          className="inline-flex cursor-pointer items-center gap-2 rounded-[25px] bg-oxy-blue px-7 py-2.5 text-sm font-semibold text-white transition hover:bg-oxy-blue-dark disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{pendiente ? "Guardando..." : "Guardar producto"}</span>
        </button>
      </div>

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

      {/* Paso 1: Fotos */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
        <div>
          <h2 className="text-base font-bold text-oxy-title">1. Fotos del producto</h2>
          <p className="text-xs text-oxy-body">
            La <strong>primera foto</strong> será la portada principal y la{" "}
            <strong>segunda foto</strong> aparecerá automáticamente al pasar el cursor encima del
            producto.
          </p>
        </div>
        <ImageUploaderField
          carpeta="productos"
          imagenes={imagenes}
          onChange={setImagenes}
          maxImagenes={10}
        />
      </section>

      {/* Paso 2: Información básica y Precio */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <h2 className="text-base font-bold text-oxy-title">2. Nombre, categoría y precio</h2>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5 md:col-span-2">
            <label className="block text-sm font-semibold text-oxy-title">
              Nombre del producto *
            </label>
            <input
              type="text"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Moisture Aqua Serum"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-oxy-title">Categoría *</label>
            <select
              required
              value={categoriaId}
              onChange={(e) => setCategoriaId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
            >
              {taxonomias.categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-oxy-title">Línea (opcional)</label>
            <select
              value={lineaId}
              onChange={(e) => setLineaId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
            >
              <option value="">Sin línea específica</option>
              {taxonomias.lineas.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-oxy-title">
              Precio principal (USD) *
            </label>
            <input
              type="text"
              inputMode="decimal"
              required
              value={precioBaseUsd}
              onChange={(e) => setPrecioBaseUsd(e.target.value)}
              placeholder="Ej. 70.00"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-oxy-title">
              Precio de oferta (USD, opcional)
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={precioOfertaUsd}
              onChange={(e) => setPrecioOfertaUsd(e.target.value)}
              placeholder="Déjalo vacío si no tiene descuento"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-oxy-title">Disponibilidad</label>
            <select
              value={estadoStock}
              onChange={(e) => setEstadoStock(e.target.value as EstadoStockProducto)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
            >
              <option value="disponible">Disponible</option>
              <option value="pocas_unidades">Pocas unidades</option>
              <option value="agotado">Agotado</option>
            </select>
          </div>
        </div>

        {/* Interruptores claros */}
        <div className="grid gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-oxy-title">
            <input
              type="checkbox"
              checked={activo}
              onChange={(e) => setActivo(e.target.checked)}
              className="h-4 w-4 accent-oxy-blue"
            />
            <span>Visible en mi página</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-oxy-title">
            <input
              type="checkbox"
              checked={mostrarPrecio}
              onChange={(e) => setMostrarPrecio(e.target.checked)}
              className="h-4 w-4 accent-oxy-blue"
            />
            <span>Mostrar precio al público</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-oxy-title">
            <input
              type="checkbox"
              checked={esDestacado}
              onChange={(e) => setEsDestacado(e.target.checked)}
              className="h-4 w-4 accent-oxy-blue"
            />
            <span>Mostrar en Más Vendidos</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-oxy-title">
            <input
              type="checkbox"
              checked={esOferta}
              onChange={(e) => setEsOferta(e.target.checked)}
              className="h-4 w-4 accent-oxy-blue"
            />
            <span>Etiqueta de Oferta</span>
          </label>
        </div>

        {/* Necesidades de piel */}
        <div className="space-y-2 pt-2">
          <p className="text-sm font-semibold text-oxy-title">
            ¿Para qué tipo o necesidad de piel es ideal?
          </p>
          <div className="flex flex-wrap gap-2">
            {taxonomias.necesidades.map((nec) => {
              const seleccionada = necesidadIds.includes(nec.id);
              return (
                <button
                  key={nec.id}
                  type="button"
                  onClick={() => alternarNecesidad(nec.id)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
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
      </section>

      {/* Paso 3: Descripción y 4 bloques clínicos */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div>
          <h2 className="text-base font-bold text-oxy-title">3. Descripción y ficha del producto</h2>
          <p className="text-xs text-oxy-body">
            Estos textos aparecen en la ventana rápida y en los 4 desplegables de la ficha completa.
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-oxy-title">
            Resumen corto (se ve al abrir el producto)
          </label>
          <textarea
            rows={2}
            value={resumenCorto}
            onChange={(e) => setResumenCorto(e.target.value)}
            placeholder="Describe en 1 o 2 frases qué hace este producto..."
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-oxy-title">Detalles</label>
            <textarea
              rows={3}
              value={detalles}
              onChange={(e) => setDetalles(e.target.value)}
              placeholder="Explicación más amplia del producto..."
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-oxy-title">
              Beneficios (escribe uno en cada línea)
            </label>
            <textarea
              rows={3}
              value={beneficios}
              onChange={(e) => setBeneficios(e.target.value)}
              placeholder={"Hidratación profunda\nCalma rojeces\nFortalece la barrera cutánea"}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-oxy-title">Modo de uso</label>
            <textarea
              rows={3}
              value={modoUso}
              onChange={(e) => setModoUso(e.target.value)}
              placeholder="Cómo aplicarlo paso a paso..."
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-oxy-title">Ingredientes clave</label>
            <textarea
              rows={3}
              value={ingredientesClave}
              onChange={(e) => setIngredientesClave(e.target.value)}
              placeholder="Ej. Ácido Hialurónico, Centella Asiática, Oxígeno Puro..."
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-oxy-title">
            Lista completa de ingredientes (opcional)
          </label>
          <textarea
            rows={2}
            value={ingredientesCompletos}
            onChange={(e) => setIngredientesCompletos(e.target.value)}
            placeholder="Lista detallada INCI si deseas mostrarla..."
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-oxy-title outline-none focus:border-oxy-blue"
          />
        </div>
      </section>

      {/* Paso 4: Presentaciones / Tamaños opcionales */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-oxy-title">
              4. Presentaciones o tamaños (opcional)
            </h2>
            <p className="text-xs text-oxy-body">
              Si este producto viene en varios tamaños (por ejemplo 50ml y 250ml), agrégalos aquí.
            </p>
          </div>
          <button
            type="button"
            onClick={agregarVariante}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[25px] border border-oxy-blue bg-white px-4 py-2 text-xs font-semibold text-oxy-blue hover:bg-oxy-blue hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Agregar presentación</span>
          </button>
        </div>

        {variantes.length === 0 ? (
          <p className="text-xs text-oxy-body">
            Sin presentaciones múltiples: se usará automáticamente el precio principal.
          </p>
        ) : (
          <div className="space-y-2.5">
            {variantes.map((v, idx) => (
              <div
                key={idx}
                className="grid items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12"
              >
                <input
                  type="text"
                  value={v.etiqueta}
                  onChange={(e) => actualizarVariante(idx, { etiqueta: e.target.value })}
                  placeholder="Ej. 200ml / 6.76 fl.oz"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-oxy-title sm:col-span-5"
                />
                <input
                  type="text"
                  inputMode="decimal"
                  value={v.precioUsd}
                  onChange={(e) => actualizarVariante(idx, { precioUsd: e.target.value })}
                  placeholder="Precio USD"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-oxy-title sm:col-span-3"
                />
                <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-oxy-title sm:col-span-3">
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
                  className="justify-self-end cursor-pointer rounded-lg p-2 text-red-600 hover:bg-red-50 sm:col-span-1"
                  title="Quitar presentación"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="flex items-center justify-end gap-3 pb-6">
        <Link
          href="/admin/productos"
          className="px-5 py-2.5 text-sm font-semibold text-oxy-body hover:text-oxy-title"
        >
          Cancelar
        </Link>
        <button
          type="submit"
          disabled={pendiente}
          className="inline-flex cursor-pointer items-center gap-2 rounded-[25px] bg-oxy-blue px-8 py-3 text-sm font-semibold text-white transition hover:bg-oxy-blue-dark disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{pendiente ? "Guardando..." : "Guardar producto"}</span>
        </button>
      </div>
    </form>
  );
}
