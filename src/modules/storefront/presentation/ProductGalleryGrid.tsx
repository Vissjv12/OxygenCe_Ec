"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, MessageCircle, Search, X } from "lucide-react";
import { registrarEventoPublico } from "@/core/analytics/track-client";
import type { ResumenProducto } from "@/modules/catalog/domain/repositories";
import type { ConfiguracionWhatsApp } from "@/modules/settings/domain/entities";
import { ProductVisualPlaceholder } from "./ProductVisualPlaceholder";

interface ProductGalleryGridProps {
  productos: ResumenProducto[];
  whatsapp: ConfiguracionWhatsApp;
  columnas?: 3 | 4;
}

function construirUrlWhatsAppCliente(
  whatsapp: ConfiguracionWhatsApp,
  nombreProducto: string,
  slugProducto: string,
  presentacion: string,
  precio: string
): string {
  const digitos = whatsapp.numero.replace(/[^0-9]/g, "");
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
  const enlaceProducto = baseUrl ? `${baseUrl}/productos/${slugProducto}` : "";

  const mensaje = whatsapp.plantillaProducto
    .replaceAll("{producto}", nombreProducto)
    .replaceAll("{presentacion}", presentacion)
    .replaceAll("{precio}", precio)
    .replaceAll("{enlace}", enlaceProducto)
    .replace(/\s{2,}/g, " ")
    .trim();

  if (!digitos) return "#";
  return `https://wa.me/${digitos}?text=${encodeURIComponent(mensaje)}`;
}

function formatearPrecioTarjeta(p: ResumenProducto): string {
  if (!p.mostrarPrecio) return "Consultar precio";
  if (p.variantes.length > 1) {
    const minimo = Math.min(...p.variantes.map((v) => Number(v.precioUsd)));
    return `Desde $${minimo.toFixed(2)}`;
  }
  const precio = p.precioOfertaUsd ?? p.precioBaseUsd;
  return `$${Number(precio).toFixed(2)}`;
}

export function ProductGalleryGrid({
  productos,
  whatsapp,
  columnas = 4,
}: ProductGalleryGridProps) {
  const [indiceModal, setIndiceModal] = useState<number | null>(null);
  const [indiceVariante, setIndiceVariante] = useState(0);
  const [indiceFoto, setIndiceFoto] = useState(0);

  const productoActivo = indiceModal !== null ? (productos[indiceModal] ?? null) : null;

  const abrirModal = (indice: number) => {
    setIndiceModal(indice);
    const prod = productos[indice];
    if (prod) {
      registrarEventoPublico({
        tipo: "visita_producto",
        productoId: prod.id,
        referencia: prod.nombre,
      });
    }
    const primerDisponible = prod?.variantes.findIndex((v) => v.disponible) ?? 0;
    setIndiceVariante(primerDisponible >= 0 ? primerDisponible : 0);
    setIndiceFoto(0);
  };

  const cerrarModal = useCallback(() => {
    setIndiceModal(null);
  }, []);

  const navegarProducto = useCallback(
    (delta: number) => {
      if (indiceModal === null || productos.length === 0) return;
      const siguiente = (indiceModal + delta + productos.length) % productos.length;
      setIndiceModal(siguiente);
      const prod = productos[siguiente];
      const primerDisponible = prod?.variantes.findIndex((v) => v.disponible) ?? 0;
      setIndiceVariante(primerDisponible >= 0 ? primerDisponible : 0);
      setIndiceFoto(0);
    },
    [indiceModal, productos]
  );

  useEffect(() => {
    if (indiceModal === null) return;
    const manejarTecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") cerrarModal();
      if (e.key === "ArrowLeft") navegarProducto(-1);
      if (e.key === "ArrowRight") navegarProducto(1);
    };
    window.addEventListener("keydown", manejarTecla);
    return () => window.removeEventListener("keydown", manejarTecla);
  }, [indiceModal, cerrarModal, navegarProducto]);

  const varianteSeleccionada = productoActivo?.variantes[indiceVariante] ?? null;
  const precioModal = productoActivo
    ? varianteSeleccionada
      ? Number(varianteSeleccionada.precioUsd).toFixed(2)
      : Number(productoActivo.precioOfertaUsd ?? productoActivo.precioBaseUsd).toFixed(2)
    : "0.00";

  const fotosModal = productoActivo?.imagenesUrls ?? [];

  return (
    <>
      <div
        className={`grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 ${
          columnas === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"
        }`}
      >
        {productos.map((p, idx) => (
          <article key={p.id} className="group flex flex-col bg-white">
            {/* Imagen limpia sobre #eaeaea + crossfade a 2ª foto + botón circular lupa */}
            <div
              onClick={() => abrirModal(idx)}
              className="relative aspect-square w-full cursor-pointer overflow-hidden bg-oxy-surface"
            >
              {/* Foto principal */}
              {p.imagenPrincipalUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.imagenPrincipalUrl}
                  alt={p.nombre}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              ) : (
                <ProductVisualPlaceholder nombre={p.nombre} linea={p.lineaNombre} variante="principal" />
              )}

              {/* 2ª Foto en hover (crossfade suave) */}
              <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                {p.imagenSecundariaUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.imagenSecundariaUrl}
                    alt={`${p.nombre} textura`}
                    className="h-full w-full object-cover"
                  />
                ) : !p.imagenPrincipalUrl ? (
                  <ProductVisualPlaceholder
                    nombre={p.nombre}
                    linea={p.lineaNombre}
                    variante="secundaria"
                  />
                ) : null}
              </div>

              {/* Etiqueta sobria superior izquierda solo si aplica */}
              {p.estadoStock === "agotado" && (
                <span className="absolute left-3 top-3 bg-[#343434] px-2.5 py-0.5 text-[11px] font-medium text-white">
                  Agotado
                </span>
              )}
              {p.estadoStock === "pocas_unidades" && (
                <span className="absolute left-3 top-3 bg-[#343434] px-2.5 py-0.5 text-[11px] font-medium text-white">
                  Pocas unidades
                </span>
              )}

              {/* Botón circular blanco con lupa (38x38px, fade + scale en hover) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  abrirModal(idx);
                }}
                aria-label={`Vista rápida de ${p.nombre}`}
                className="absolute bottom-3 right-3 flex h-[38px] w-[38px] scale-75 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white text-oxy-title opacity-0 shadow-xs transition-all duration-200 hover:text-oxy-blue group-hover:scale-100 group-hover:opacity-100"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>

            {/* Bloque de texto minimalista alineado a la izquierda (igual a us.oxygenceuticals.com) */}
            <div className="pt-3.5 text-left">
              <Link
                href={`/productos/${p.slug}`}
                className="block text-base font-medium leading-snug text-oxy-title transition hover:text-oxy-blue"
              >
                {p.nombre}
              </Link>
              <div className="mt-1.5 flex items-center gap-2 text-sm text-oxy-body">
                <span>{formatearPrecioTarjeta(p)}</span>
                {p.mostrarPrecio && p.precioOfertaUsd && p.variantes.length <= 1 && (
                  <span className="text-xs line-through opacity-60">
                    ${Number(p.precioBaseUsd).toFixed(2)}
                  </span>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* MODAL QUICK-VIEW FIEL AL SITIO ORIGINAL (Con ← →, galería, descripción clara y WhatsApp) */}
      {productoActivo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) cerrarModal();
          }}
        >
          <div className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto bg-white p-6 shadow-2xl sm:p-9">
            {/* Controles superiores derechos: ← → × */}
            <div className="mb-4 flex items-center justify-end gap-3 text-oxy-body">
              {productos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => navegarProducto(-1)}
                    aria-label="Producto anterior"
                    className="cursor-pointer rounded-full p-1.5 transition hover:bg-oxy-ice hover:text-oxy-title"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navegarProducto(1)}
                    aria-label="Siguiente producto"
                    className="cursor-pointer rounded-full p-1.5 transition hover:bg-oxy-ice hover:text-oxy-title"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={cerrarModal}
                aria-label="Cerrar ventana"
                className="cursor-pointer rounded-full p-1.5 transition hover:bg-oxy-ice hover:text-oxy-title"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid items-start gap-8 md:grid-cols-2">
              {/* Izquierda: Galería principal + tira de miniaturas */}
              <div className="space-y-3">
                <div className="relative aspect-square w-full overflow-hidden bg-oxy-surface">
                  {fotosModal[indiceFoto] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={fotosModal[indiceFoto]}
                      alt={productoActivo.nombre}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ProductVisualPlaceholder
                      nombre={productoActivo.nombre}
                      linea={productoActivo.lineaNombre}
                      variante={indiceFoto % 2 === 1 ? "secundaria" : "principal"}
                    />
                  )}

                  {fotosModal.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setIndiceFoto((i) => (i - 1 + fotosModal.length) % fotosModal.length)
                        }
                        aria-label="Foto anterior"
                        className="absolute left-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/85 text-oxy-title shadow-xs hover:bg-white"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setIndiceFoto((i) => (i + 1) % fotosModal.length)}
                        aria-label="Siguiente foto"
                        className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/85 text-oxy-title shadow-xs hover:bg-white"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>

                {fotosModal.length > 1 && (
                  <div className="grid grid-cols-5 gap-2">
                    {fotosModal.slice(0, 5).map((url, i) => (
                      <button
                        key={`${url}-${i}`}
                        type="button"
                        onClick={() => setIndiceFoto(i)}
                        className={`aspect-square cursor-pointer overflow-hidden bg-oxy-surface transition ${
                          i === indiceFoto ? "ring-2 ring-oxy-blue" : "opacity-75 hover:opacity-100"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={`${productoActivo.nombre} miniatura ${i + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Derecha: Título, Precio, Descripción clara, Presentaciones, WhatsApp y Ver detalles */}
              <div className="space-y-4 text-left">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-oxy-blue">
                    {productoActivo.categoriaNombre}
                    {productoActivo.lineaNombre ? ` · ${productoActivo.lineaNombre}` : ""}
                  </p>
                  <h2 className="mt-1 text-2xl sm:text-3xl font-normal text-oxy-title">
                    {productoActivo.nombre}
                  </h2>
                  <p className="mt-2 text-lg text-oxy-blue font-medium">
                    {productoActivo.mostrarPrecio ? `$${precioModal} USD` : "Consultar precio"}
                  </p>
                </div>

                {productoActivo.resumenCorto && (
                  <p className="text-sm leading-relaxed text-oxy-body">
                    {productoActivo.resumenCorto}
                  </p>
                )}

                {productoActivo.beneficios && (
                  <div className="rounded-lg bg-oxy-ice/75 p-3.5 text-xs leading-relaxed text-oxy-body">
                    <span className="mb-1 block font-semibold text-oxy-blue">
                      Beneficios destacados:
                    </span>
                    <ul className="space-y-1">
                      {productoActivo.beneficios
                        .split("\n")
                        .map((b) => b.trim())
                        .filter(Boolean)
                        .slice(0, 3)
                        .map((linea, i) => (
                          <li key={i}>• {linea.replace(/^[-•]\s*/, "")}</li>
                        ))}
                    </ul>
                  </div>
                )}

                {/* Selector de presentaciones con estilo fiel a la captura */}
                {productoActivo.variantes.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <p className="text-xs font-medium text-oxy-body">Presentación</p>
                    <div className="flex flex-wrap gap-2">
                      {productoActivo.variantes.map((v, i) => {
                        const activa = i === indiceVariante;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            disabled={!v.disponible}
                            onClick={() => setIndiceVariante(i)}
                            style={
                              !v.disponible
                                ? {
                                    backgroundImage:
                                      "linear-gradient(to top left, transparent calc(50% - 0.8px), #d1d5db 50%, transparent calc(50% + 0.8px))",
                                  }
                                : undefined
                            }
                            className={`inline-flex items-center gap-2 border px-3.5 py-2 text-xs transition ${
                              !v.disponible
                                ? "cursor-not-allowed border-slate-200 text-slate-400"
                                : activa
                                  ? "cursor-pointer border-oxy-blue bg-white text-oxy-title ring-1 ring-oxy-blue"
                                  : "cursor-pointer border-slate-300 text-oxy-body hover:border-oxy-blue"
                            }`}
                          >
                            <span
                              className={`flex h-3 w-3 items-center justify-center rounded-full border ${
                                activa && v.disponible ? "border-oxy-blue" : "border-slate-300"
                              }`}
                            >
                              {activa && v.disponible && (
                                <span className="h-1.5 w-1.5 rounded-full bg-oxy-blue" />
                              )}
                            </span>
                            <span>{v.etiqueta}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Botón píldora directo a WhatsApp + enlace Ver detalles completos */}
                <div className="space-y-3 pt-2">
                  <a
                    href={construirUrlWhatsAppCliente(
                      whatsapp,
                      productoActivo.nombre,
                      productoActivo.slug,
                      varianteSeleccionada?.etiqueta ?? "Presentación estándar",
                      productoActivo.mostrarPrecio ? precioModal : "Consultar"
                    )}
                    onClick={() =>
                      registrarEventoPublico({
                        tipo: "clic_whatsapp_producto",
                        productoId: productoActivo.id,
                        referencia: productoActivo.nombre,
                      })
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-[25px] bg-oxy-blue px-6 py-3 text-sm font-medium text-white transition hover:bg-oxy-blue-dark"
                  >
                    <MessageCircle className="h-4 w-4 text-whatsapp" />
                    <span>Consultar / Pedir por WhatsApp</span>
                  </a>

                  <div>
                    <Link
                      href={`/productos/${productoActivo.slug}`}
                      onClick={cerrarModal}
                      className="inline-block text-xs font-medium text-oxy-title underline underline-offset-4 transition hover:text-oxy-blue"
                    >
                      Ver detalles completos
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
