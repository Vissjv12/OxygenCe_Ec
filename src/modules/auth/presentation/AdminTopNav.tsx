"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LogOut, Menu, X } from "lucide-react";
import { cn } from "@/core/utils/cn";
import { accionCerrarSesion } from "./actions";

interface AdminTopNavProps {
  nombreUsuario: string;
}

const pestanasPanel = [
  { href: "/admin", etiqueta: "Resumen", exacto: true },
  { href: "/admin/productos", etiqueta: "Mis Productos", exacto: false },
  { href: "/admin/whatsapp", etiqueta: "Mi WhatsApp", exacto: false },
  { href: "/admin/secciones", etiqueta: "Partes de mi Página", exacto: false },
  { href: "/admin/configuracion", etiqueta: "Redes y Contacto", exacto: false },
  { href: "/admin/seguridad", etiqueta: "Seguridad", exacto: false },
];

export function AdminTopNav({ nombreUsuario }: AdminTopNavProps) {
  const pathname = usePathname();
  const [menuMovil, setMenuMovil] = useState(false);

  const esActivo = (href: string, exacto: boolean) =>
    exacto ? pathname === href : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Fila superior: Título de consola + Acciones rápidas */}
        <div className="flex items-center justify-between gap-4 pt-4 pb-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/admin"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-oxy-blue text-xs font-bold text-white shadow-xs"
            >
              O₂
            </Link>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-oxy-blue">
                Panel de Control · OxygenCeuticals Ecuador
              </p>
              <p className="truncate text-xs text-oxy-body">
                Sesión activa: <span className="font-medium text-oxy-title">{nombreUsuario}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-full border border-oxy-blue/30 bg-oxy-ice px-3.5 py-1.5 text-xs font-semibold text-oxy-blue transition hover:bg-oxy-blue hover:text-white sm:inline-flex"
            >
              <span>Ver mi página</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <form action={accionCerrarSesion} className="hidden sm:block">
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-1.5 text-xs font-medium text-oxy-body transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Salir</span>
              </button>
            </form>

            <button
              type="button"
              onClick={() => setMenuMovil((v) => !v)}
              className="rounded-lg p-2 text-oxy-blue hover:bg-oxy-ice md:hidden"
              aria-label="Abrir menú del panel"
            >
              {menuMovil ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Barra de categorías horizontal limpia estilo menú de opciones dinámico */}
        <nav
          className="hidden items-center gap-0 overflow-x-auto border-t border-slate-100 md:flex"
          aria-label="Secciones del panel"
        >
          {pestanasPanel.map((tab, idx) => {
            const activo = esActivo(tab.href, tab.exacto);
            return (
              <div key={tab.href} className="flex items-center">
                {idx > 0 && <span className="h-3.5 w-px bg-slate-200" aria-hidden="true" />}
                <Link
                  href={tab.href}
                  className={cn(
                    "relative whitespace-nowrap px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] transition",
                    activo
                      ? "text-oxy-blue"
                      : "text-oxy-body hover:bg-oxy-ice/50 hover:text-oxy-title"
                  )}
                >
                  {tab.etiqueta}
                  <span
                    className={cn(
                      "absolute bottom-0 left-3 right-3 h-[2.5px] rounded-full transition-all duration-200",
                      activo ? "bg-oxy-blue opacity-100" : "bg-transparent opacity-0"
                    )}
                  />
                </Link>
              </div>
            );
          })}
        </nav>

        {/* Menú desplegable móvil */}
        {menuMovil && (
          <div className="space-y-1 border-t border-slate-100 py-3 md:hidden">
            {pestanasPanel.map((tab) => {
              const activo = esActivo(tab.href, tab.exacto);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  onClick={() => setMenuMovil(false)}
                  className={cn(
                    "block rounded-xl px-3.5 py-2.5 text-xs font-semibold uppercase tracking-wider",
                    activo ? "bg-oxy-blue text-white" : "text-oxy-title hover:bg-oxy-ice"
                  )}
                >
                  {tab.etiqueta}
                </Link>
              );
            })}
            <div className="flex items-center gap-2 pt-2">
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 rounded-xl border border-oxy-blue/30 bg-oxy-ice py-2 text-center text-xs font-semibold text-oxy-blue"
              >
                Ver mi página ↗
              </Link>
              <form action={accionCerrarSesion} className="flex-1">
                <button
                  type="submit"
                  className="w-full rounded-xl border border-slate-200 py-2 text-xs font-semibold text-oxy-body"
                >
                  Cerrar sesión
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
