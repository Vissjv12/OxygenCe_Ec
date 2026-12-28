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

  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-[#e5f1fa] via-oxy-ice to-[#d7eaf8]">
      {slide.imagenUrl && (
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={slide.imagenUrl}
            alt={slide.titulo}
            className="h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-oxy-ice/75 to-transparent" />
        </div>
      )}

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-6 py-16 sm:px-16 sm:py-24 md:grid-cols-2">
        <div className="space-y-5">
          <span className="inline-block rounded-full bg-white/90 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-oxy-blue">
            {slide.etiqueta}
          </span>
          <h1 className="text-3xl font-bold leading-tight text-oxy-title sm:text-5xl">
            {slide.titulo}
          </h1>
          <p className="max-w-lg text-base leading-relaxed text-oxy-body">{slide.subtitulo}</p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {slide.externo ? (
              <a
                href={slide.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-[25px] border-2 border-oxy-blue bg-oxy-blue px-8 py-2.5 text-sm font-medium text-white transition hover:bg-oxy-blue-dark"
              >
                {slide.textoBoton}
              </a>
            ) : (
              <Link
                href={slide.href}
                className="rounded-[25px] border-2 border-oxy-blue bg-oxy-blue px-8 py-2.5 text-sm font-medium text-white transition hover:bg-oxy-blue-dark"
              >
                {slide.textoBoton}
              </Link>
            )}

            <a
              href={whatsappGeneralHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-[25px] border-2 border-oxy-blue bg-white/80 px-6 py-2.5 text-sm font-medium text-oxy-blue transition hover:bg-oxy-blue hover:text-white"
            >
              <MessageCircle className="h-4 w-4 text-whatsapp" />
              <span>Asesoría Ecuador</span>
            </a>
          </div>
        </div>

        {/* Composición visual clínica cuando no hay banner fotográfico cargado */}
        {!slide.imagenUrl && (
          <div className="hidden justify-center md:flex">
            <div className="flex h-72 w-full max-w-md items-center justify-center rounded-2xl border border-white bg-white/75 p-6 shadow-xs">
              <svg className="h-full w-full" viewBox="0 0 360 220" fill="none">
                <circle cx="180" cy="115" r="88" fill="#f0f9ff" />
                <circle cx="255" cy="60" r="24" fill="#355f8a" opacity="0.08" />
                <circle cx="90" cy="160" r="18" fill="#355f8a" opacity="0.1" />
                <rect x="72" y="64" width="66" height="122" rx="12" fill="#ffffff" stroke="#355f8a" strokeWidth="1.5" />
                <rect x="88" y="42" width="34" height="22" rx="4" fill="#355f8a" />
                <rect x="82" y="96" width="46" height="4" rx="2" fill="#355f8a" />
                <text x="105" y="116" textAnchor="middle" fill="#343434" fontSize="9" fontWeight="700">PORE MASK</text>
                <text x="105" y="129" textAnchor="middle" fill="#616161" fontSize="7">OxygenCeuticals</text>
                <rect x="150" y="48" width="64" height="138" rx="14" fill="#355f8a" />
                <rect x="166" y="26" width="32" height="22" rx="4" fill="#e2eef7" stroke="#355f8a" strokeWidth="1.2" />
                <rect x="158" y="88" width="48" height="58" rx="6" fill="#ffffff" />
                <text x="182" y="110" textAnchor="middle" fill="#355f8a" fontSize="9.5" fontWeight="700">ACELL-300</text>
                <text x="182" y="122" textAnchor="middle" fill="#616161" fontSize="7.5">FLUID 50ml</text>
                <text x="182" y="137" textAnchor="middle" fill="#355f8a" fontSize="7" fontWeight="600">O₂ POST CARE</text>
                <rect x="228" y="76" width="58" height="110" rx="10" fill="#f7fbff" stroke="#355f8a" strokeWidth="1.5" />
                <rect x="242" y="54" width="30" height="22" rx="4" fill="#b7d4ec" />
                <text x="257" y="118" textAnchor="middle" fill="#355f8a" fontSize="8.5" fontWeight="700">MOISTURE</text>
                <text x="257" y="130" textAnchor="middle" fill="#616161" fontSize="7.5">AQUA SERUM</text>
              </svg>
            </div>
          </div>
        )}
      </div>

      {/* Flechas e indicadores */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => setActivo((prev) => (prev - 1 + slides.length) % slides.length)}
            aria-label="Banner anterior"
            className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/80 text-oxy-blue shadow-xs transition hover:bg-white sm:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setActivo((prev) => (prev + 1) % slides.length)}
            aria-label="Siguiente banner"
            className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/80 text-oxy-blue shadow-xs transition hover:bg-white sm:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="relative flex items-center justify-center gap-2 pb-6">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActivo(idx)}
                aria-label={`Ver banner ${idx + 1}`}
                className={`h-2 cursor-pointer rounded-full transition-all ${
                  idx === activo ? "w-7 bg-oxy-blue" : "w-2.5 bg-oxy-blue/30"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
