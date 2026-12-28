"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, MessageCircle, Minus, Plus } from "lucide-react";
import { registrarEventoPublico } from "@/core/analytics/track-client";
import type { ProductoDetalleCompleto } from "@/modules/catalog/domain/entities";
import type { ConfiguracionWhatsApp } from "@/modules/settings/domain/entities";
import { ProductVisualPlaceholder } from "./ProductVisualPlaceholder";

interface ProductDetailClientProps {
  producto: ProductoDetalleCompleto;
  whatsapp: ConfiguracionWhatsApp;
}

export function ProductDetailClient({ producto, whatsapp }: ProductDetailClientProps) {
  const primerDisponible = producto.variantes.findIndex((v) => v.disponible);
  const [indiceVariante, setIndiceVariante] = useState(
    primerDisponible >= 0 ? primerDisponible : 0
  );
  const [indiceFoto, setIndiceFoto] = useState(0);
  const [acordeonAbierto, setAcordeonAbierto] = useState<string | null>("detalles");

  useEffect(() => {
    registrarEventoPublico({
      tipo: "visita_producto",
      productoId: producto.id,
      referencia: producto.nombre,
    });
  }, [producto.id, producto.nombre]);

  const variante = producto.variantes[indiceVariante] ?? null;
  const precioActual = variante
    ? Number(variante.precioUsd).toFixed(2)
    : Number(producto.precioOfertaUsd ?? producto.precioBaseUsd).toFixed(2);

  const fotos = producto.imagenes;

  const construirUrlWhatsApp = (): string => {
    const digitos = whatsapp.numero.replace(/[^0-9]/g, "");
    if (!digitos) return "#";

    const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
    const enlaceProducto = baseUrl ? `${baseUrl}/productos/${producto.slug}` : "";

    const mensaje = whatsapp.plantillaProducto
      .replaceAll("{producto}", producto.nombre)
      .replaceAll("{presentacion}", variante?.etiqueta ?? "Presentación estándar")
      .replaceAll("{precio}", producto.mostrarPrecio ? precioActual : "Consultar")
      .replaceAll("{enlace}", enlaceProducto)
      .replace(/\s{2,}/g, " ")
      .trim();

    return `https://wa.me/${digitos}?text=${encodeURIComponent(mensaje)}`;
  };

  const acordeones = [
    {
      clave: "detalles",
      titulo: "Detalles",
      contenido: producto.detalles || producto.resumenCorto || "Fórmula dermocosmética profesional de OxygenCeuticals.",
    },
    {
      clave: "beneficios",
      titulo: "Beneficios",
      contenido: producto.beneficios,
      esLista: true,
    },
    {
      clave: "modo_uso",
      titulo: "Modo de Uso",
      contenido: producto.modoUso,
    },
    {
      clave: "ingredientes",
      titulo: "Ingredientes Clave / Más Info",
      contenido: [
        producto.ingredientesClave ? `Ingredientes clave:\n${producto.ingredientesClave}` : "",
        producto.ingredientesCompletos ? `\nLista completa:\n${producto.ingredientesCompletos}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    },
  ].filter((a) => Boolean(a.contenido && a.contenido.trim().length > 0));

  return (
    <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
      {/* Izquierda: Galería de fotos + miniaturas */}
      <div className="space-y-4">
        <div className="relative aspect-square w-full overflow-hidden bg-oxy-surface">
          {fotos[indiceFoto] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={fotos[indiceFoto].url}
              alt={fotos[indiceFoto].textoAlternativo ?? producto.nombre}
              className="h-full w-full object-cover"
            />
          ) : (
            <ProductVisualPlaceholder
              nombre={producto.nombre}
              linea={producto.lineaNombre}
              variante={indiceFoto % 2 === 1 ? "secundaria" : "principal"}
            />
          )}

          {fotos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setIndiceFoto((i) => (i - 1 + fotos.length) % fotos.length)}
                aria-label="Foto anterior"
                className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/85 text-oxy-title shadow-xs hover:bg-white"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setIndiceFoto((i) => (i + 1) % fotos.length)}
                aria-label="Siguiente foto"
                className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/85 text-oxy-title shadow-xs hover:bg-white"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {fotos.length > 1 && (
          <div className="grid grid-cols-5 gap-2.5">
            {fotos.map((img, i) => (
              <button
                key={img.id ?? `${img.url}-${i}`}
                type="button"
                onClick={() => setIndiceFoto(i)}
                className={`aspect-square cursor-pointer overflow-hidden bg-oxy-surface transition ${
                  i === indiceFoto ? "ring-2 ring-oxy-blue" : "opacity-75 hover:opacity-100"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.url}
                  alt={img.textoAlternativo ?? `${producto.nombre} ${i + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Derecha: Info + Variantes + Botón WhatsApp + 4 Acordeones clínicos */}
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-wider text-oxy-blue">
            <Link href="/productos" className="hover:underline">
              {producto.categoriaNombre}
            </Link>
            {producto.lineaNombre && <span>· {producto.lineaNombre}</span>}
          </div>

          <h1 className="text-3xl sm:text-4xl font-normal text-oxy-title leading-tight">
            {producto.nombre}
          </h1>

          {producto.resumenCorto && (
            <p className="pt-1 text-base leading-relaxed text-oxy-body">{producto.resumenCorto}</p>
          )}
        </div>

        <div className="flex items-center justify-between border-y border-oxy-border py-4">
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-medium text-oxy-blue">
              {producto.mostrarPrecio ? `$${precioActual} USD` : "Consultar precio"}
            </span>
            {producto.mostrarPrecio && producto.precioOfertaUsd && !variante && (
              <span className="text-sm text-oxy-body line-through">
                ${Number(producto.precioBaseUsd).toFixed(2)}
              </span>
            )}
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              producto.estadoStock === "agotado"
                ? "bg-slate-800 text-white"
                : producto.estadoStock === "pocas_unidades"
                  ? "bg-amber-100 text-amber-800"
                  : "bg-oxy-ice text-oxy-blue"
            }`}
          >
            {producto.estadoStock === "agotado"
              ? "Agotado"
              : producto.estadoStock === "pocas_unidades"
                ? "Pocas unidades"
                : "Disponible en Ecuador"}
          </span>
        </div>

        {/* Selector de presentaciones */}
        {producto.variantes.length > 0 && (
          <div className="space-y-2.5">
            <p className="text-xs font-medium uppercase tracking-wider text-oxy-body">
              Presentación
            </p>
            <div className="flex flex-wrap gap-2.5">
              {producto.variantes.map((v, i) => {
                const activa = i === indiceVariante;
                return (
                  <button
                    key={v.id ?? v.etiqueta}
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
                    className={`inline-flex items-center gap-2 border px-4 py-2.5 text-sm transition ${
                      !v.disponible
                        ? "cursor-not-allowed border-slate-200 text-slate-400"
                        : activa
                          ? "cursor-pointer border-oxy-blue bg-white text-oxy-title ring-1 ring-oxy-blue"
                          : "cursor-pointer border-slate-300 text-oxy-body hover:border-oxy-blue"
                    }`}
                  >
                    <span
                      className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border ${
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

        {/* Etiquetas de necesidad de piel */}
        {producto.necesidadNombres.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {producto.necesidadNombres.map((n) => (
              <span
                key={n}
                className="rounded-full bg-oxy-ice px-3 py-1 text-xs font-medium text-oxy-blue"
              >
                {n}
              </span>
            ))}
          </div>
        )}

        {/* Botón principal directo a WhatsApp (reemplaza Carrito y Shop Pay) */}
        <div className="space-y-2.5 pt-1">
          <a
            href={construirUrlWhatsApp()}
            onClick={() =>
              registrarEventoPublico({
                tipo: "clic_whatsapp_producto",
                productoId: producto.id,
                referencia: producto.nombre,
              })
            }
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2.5 rounded-[25px] bg-oxy-blue px-8 py-3.5 text-sm font-medium text-white transition hover:bg-oxy-blue-dark"
          >
            <MessageCircle className="h-5 w-5 text-whatsapp" />
            <span>Consultar / Pedir por WhatsApp</span>
          </a>
          <p className="text-center text-xs text-oxy-body">
            Atención directa en Ecuador · El mensaje se completa automáticamente con este producto.
          </p>
        </div>

        {/* 4 Acordeones clínicos fieles al sitio original */}
        <div className="divide-y divide-oxy-border border-y border-oxy-border">
          {acordeones.map((acc) => {
            const abierto = acordeonAbierto === acc.clave;
            return (
              <div key={acc.clave}>
                <button
                  type="button"
                  onClick={() => setAcordeonAbierto(abierto ? null : acc.clave)}
                  className="flex w-full cursor-pointer items-center justify-between py-4 text-left text-xs font-bold uppercase tracking-widest text-oxy-title transition hover:text-oxy-blue"
                >
                  <span>{acc.titulo}</span>
                  {abierto ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </button>
                {abierto && (
                  <div className="pb-5 text-sm leading-relaxed text-oxy-body">
                    {acc.esLista ? (
                      <ul className="space-y-1.5">
                        {(acc.contenido ?? "")
                          .split("\n")
                          .map((l) => l.trim())
                          .filter(Boolean)
                          .map((linea, idx) => (
                            <li key={idx}>• {linea.replace(/^[-•]\s*/, "")}</li>
                          ))}
                      </ul>
                    ) : (
                      <p className="whitespace-pre-line">{acc.contenido}</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
