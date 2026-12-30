"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";

export interface SlideHero {
  id: string;
  etiqueta: string;
  titulo: string;
  subtitulo: string;
  imagenUrl?: string;
  imagenMovilUrl?: string;
  textoBoton: string;
  href: string;
  externo: boolean;
}

interface HeroCarouselProps {
  slides: SlideHero[];
  whatsappGeneralHref: string;
}

export function HeroCarousel({ slides, whatsappGeneralHref }: HeroCarouselProps) {
  const [activo, setActivo] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActivo((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const slide = slides[activo] ?? slides[0];
  if (!slide) return null;

  const tieneImagen = Boolean(slide.imagenUrl || slide.imagenMovilUrl);

  return (
    <section className="relative min-h-[460px] overflow-hidden bg-[#1e3a57] sm:min-h-[520px] lg:min-h-[560px]">
      {tieneImagen ? (
        <div className="absolute inset-0">
          {slide.imagenUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={slide.imagenUrl}
              alt={slide.titulo}
              className={`h-full w-full object-cover object-center transition-opacity duration-500 ${
                slide.imagenMovilUrl ? "hidden md:block" : "block"
              }`}
            />
          )}
          {slide.imagenMovilUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={slide.imagenMovilUrl}
              alt={slide.titulo}
              className="block h-full w-full object-cover object-center md:hidden"
            />
          )}
          {/* Velado suave para máxima legibilidad sobre fotografías claras u oscuras */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#13263a]/82 via-[#1d3955]/52 to-transparent" />
        </div>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-r from-[#23415f] via-oxy-blue to-[#4d7ba8]" />
      )}

      <div className="relative mx-auto flex min-h-[460px] max-w-7xl items-center px-6 py-16 sm:min-h-[520px] sm:px-16 lg:min-h-[560px]">
        <div className="max-w-xl space-y-5 text-white">
          <span className="inline-block rounded-full border border-white/30 bg-white/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-white backdrop-blur-xs">
            {slide.etiqueta}
          </span>
          <h1 className="font-serif text-3xl font-semibold leading-tight text-white drop-shadow-xs sm:text-5xl">
            {slide.titulo}
          </h1>
          <p className="max-w-lg text-sm leading-relaxed text-white/90 sm:text-base">
            {slide.subtitulo}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {slide.externo ? (
              <a
                href={slide.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-[25px] border-2 border-white bg-white px-8 py-2.5 text-sm font-semibold text-oxy-blue transition hover:bg-oxy-ice"
              >
                {slide.textoBoton}
              </a>
            ) : (
              <Link
                href={slide.href}
                className="rounded-[25px] border-2 border-white bg-white px-8 py-2.5 text-sm font-semibold text-oxy-blue transition hover:bg-oxy-ice"
              >
                {slide.textoBoton}
              </Link>
            )}

            <a
              href={whatsappGeneralHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-[25px] border-2 border-white/85 bg-white/10 px-6 py-2.5 text-sm font-medium text-white backdrop-blur-xs transition hover:bg-white hover:text-oxy-blue"
            >
              <MessageCircle className="h-4 w-4 text-whatsapp" />
              <span>Asesoría Ecuador</span>
            </a>
          </div>
        </div>
      </div>

      {/* Flechas e indicadores */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => setActivo((prev) => (prev - 1 + slides.length) % slides.length)}
            aria-label="Banner anterior"
            className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/85 text-oxy-blue shadow-sm transition hover:bg-white sm:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setActivo((prev) => (prev + 1) % slides.length)}
            aria-label="Siguiente banner"
            className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/85 text-oxy-blue shadow-sm transition hover:bg-white sm:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="absolute bottom-5 left-0 right-0 flex items-center justify-center gap-2">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActivo(idx)}
                aria-label={`Ver banner ${idx + 1}`}
                className={`h-2 cursor-pointer rounded-full transition-all ${
                  idx === activo ? "w-8 bg-white" : "w-2.5 bg-white/45 hover:bg-white/75"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
