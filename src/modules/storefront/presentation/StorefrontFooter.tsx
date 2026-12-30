"use client";

import Link from "next/link";
import { ArrowUp, MessageCircle } from "lucide-react";
import type { ConfiguracionGlobalCompleta } from "@/modules/settings/domain/entities";

interface StorefrontFooterProps {
  config: ConfiguracionGlobalCompleta;
  whatsappGeneralHref: string;
}

export function StorefrontFooter({ config, whatsappGeneralHref }: StorefrontFooterProps) {
  const { redesContacto, whatsapp } = config;

  const redesActivas = [
    { nombre: "Instagram", href: redesContacto.instagram },
    { nombre: "Facebook", href: redesContacto.facebook },
    { nombre: "TikTok", href: redesContacto.tiktok },
    { nombre: "YouTube", href: redesContacto.youtube },
  ].filter((r) => r.href.trim().startsWith("https://"));

  return (
    <footer className="border-t border-oxy-border bg-oxy-ice text-oxy-title">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6">
        {/* Barra superior del footer: Volver arriba + Redes redireccionadas */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-oxy-blue/10 pb-7">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-oxy-blue transition hover:opacity-75"
          >
            <span>Volver arriba</span>
            <ArrowUp className="h-4 w-4" />
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            {redesActivas.map((red) => (
              <a
                key={red.nombre}
                href={red.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-oxy-blue/20 bg-white px-3.5 py-1.5 text-xs font-medium text-oxy-title transition hover:border-oxy-blue hover:text-oxy-blue"
              >
                {red.nombre}
              </a>
            ))}
            <a
              href={whatsappGeneralHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-oxy-blue px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-oxy-blue-dark"
            >
              <MessageCircle className="h-3.5 w-3.5 text-whatsapp" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        {/* 4 Columnas limpias fieles al layout original, 100% Ecuador */}
        <div className="grid gap-10 pt-10 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-oxy-blue">Catálogo</h3>
            <ul className="space-y-2.5 text-oxy-body">
              <li>
                <Link href="/productos" className="transition hover:text-oxy-blue">
                  Todos los Productos
                </Link>
              </li>
              <li>
                <Link href="/productos?destacados=1" className="transition hover:text-oxy-blue">
                  Más Vendidos
                </Link>
              </li>
              <li>
                <Link href="/productos?ofertas=1" className="transition hover:text-oxy-blue">
                  Ofertas
                </Link>
              </li>
              <li>
                <Link
                  href="/productos?necesidad=post-procedimiento"
                  className="transition hover:text-oxy-blue"
                >
                  Cuidado Post-Procedimiento
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-oxy-blue">
              Atención en Ecuador
            </h3>
            <ul className="space-y-2.5 text-oxy-body">
              <li>Envíos a todo el país</li>
              <li>Asesoría directa por WhatsApp</li>
              <li>Productos dermocosméticos originales</li>
              <li>
                <Link href="/consulta-piel" className="transition hover:text-oxy-blue">
                  Consulta de Piel (Quiz)
                </Link>
              </li>
              <li>
                <Link href="/tratamientos" className="transition hover:text-oxy-blue">
                  Tratamientos — Oxygen Ecuador
                </Link>
              </li>
              <li>
                <Link href="/privacidad" className="transition hover:text-oxy-blue">
                  Política de Privacidad (LOPDP)
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 sm:col-span-2 lg:border-l lg:border-oxy-blue/15 lg:pl-10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-oxy-blue">
              Contáctanos — OxygenCeuticals Ecuador
            </h3>
            <div className="grid gap-6 sm:grid-cols-2 text-oxy-body">
              <div className="space-y-1.5">
                <p className="font-semibold text-oxy-title">Distribución Ecuador</p>
                {redesContacto.ubicacion && <p>{redesContacto.ubicacion}</p>}
                {whatsapp.numero && (
                  <p>
                    <a
                      href={whatsappGeneralHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-oxy-blue hover:underline"
                    >
                      WhatsApp: {whatsapp.numero}
                    </a>
                  </p>
                )}
                {redesContacto.correo && (
                  <p>
                    <a
                      href={`mailto:${redesContacto.correo}`}
                      className="text-oxy-blue hover:underline"
                    >
                      {redesContacto.correo}
                    </a>
                  </p>
                )}
                {redesContacto.horario && <p className="text-xs">{redesContacto.horario}</p>}
              </div>

              <div className="space-y-2">
                <p className="font-semibold text-oxy-title">Origen de la Marca</p>
                <p className="text-xs leading-relaxed">
                  Fórmulas dermocosméticas basadas en oxígeno puro desarrolladas en Seúl, República
                  de Corea, disponibles para clientes en Ecuador.
                </p>
                <Link
                  href="/nosotros"
                  className="inline-block text-xs font-medium text-oxy-blue hover:underline"
                >
                  Conocer la Historia de la Marca →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
