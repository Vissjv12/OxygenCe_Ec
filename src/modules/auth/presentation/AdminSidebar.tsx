"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  Globe,
  Home,
  LayoutGrid,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  Shield,
  X,
} from "lucide-react";
import { cn } from "@/core/utils/cn";
import { accionCerrarSesion } from "./actions";

interface AdminSidebarProps {
  nombreUsuario: string;
}

const enlacesPanel = [
  {
    href: "/admin",
    etiqueta: "Inicio del Panel",
    descripcion: "Resumen general",
    icono: Home,
    exacto: true,
  },
  {
    href: "/admin/productos",
    etiqueta: "Mis Productos",
    descripcion: "Fotos, precios y textos",
    icono: Package,
    exacto: false,
  },
  {
    href: "/admin/whatsapp",
    etiqueta: "Mi WhatsApp",
    descripcion: "Número y mensaje",
    icono: MessageCircle,
    exacto: false,
  },
  {
    href: "/admin/secciones",
    etiqueta: "Partes de mi Página",
    descripcion: "Mostrar u ocultar bloques",
    icono: LayoutGrid,
    exacto: false,
  },
  {
    href: "/admin/configuracion",
    etiqueta: "Mis Redes y Contacto",
    descripcion: "Iconos, aviso y correo",
    icono: Globe,
    exacto: false,
  },
  {
    href: "/admin/seguridad",
    etiqueta: "Mi Contraseña",
    descripcion: "Protección de tu acceso",
    icono: Shield,
    exacto: false,
  },
];

export function AdminSidebar({ nombreUsuario }: AdminSidebarProps) {
  const pathname = usePathname();
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  const esActivo = (href: string, exacto: boolean) =>
    exacto ? pathname === href : pathname.startsWith(href);

  const contenidoMenu = (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-6">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-oxy-blue text-sm font-bold text-white">
            O₂
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-oxy-title">OxygenCeuticals</p>
            <p className="truncate text-xs text-oxy-blue font-medium">Panel Ecuador</p>
          </div>
        </div>

        <nav className="space-y-1.5" aria-label="Menú del panel">
          {enlacesPanel.map((item) => {
            const Icono = item.icono;
            const activo = esActivo(item.href, item.exacto);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuMovilAbierto(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 transition",
                  activo
                    ? "bg-oxy-blue text-white shadow-xs"
                    : "text-oxy-title hover:bg-oxy-ice"
                )}
              >
                <Icono
                  className={cn("h-5 w-5 shrink-0", activo ? "text-white" : "text-oxy-blue")}
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold leading-tight">{item.etiqueta}</p>
                  <p
                    className={cn(
                      "truncate text-xs leading-tight mt-0.5",
                      activo ? "text-white/80" : "text-oxy-body"
                    )}
                  >
                    {item.descripcion}
                  </p>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-slate-200 pt-4">
        <p className="truncate px-2 text-xs text-oxy-body">
          Conectado como <strong className="text-oxy-title">{nombreUsuario}</strong>
        </p>

        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-oxy-blue/30 bg-oxy-ice px-3.5 py-2.5 text-xs font-semibold text-oxy-blue transition hover:bg-oxy-blue hover:text-white"
        >
          <ExternalLink className="h-4 w-4" />
          <span>Ver mi página web</span>
        </Link>

        <form action={accionCerrarSesion}>
          <button
            type="submit"
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-oxy-body transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-4 w-4" />
            <span>Cerrar sesión</span>
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      {/* Barra superior móvil */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-oxy-blue text-xs font-bold text-white">
            O₂
          </div>
          <span className="text-sm font-bold text-oxy-title">Panel OxygenCeuticals</span>
        </div>
        <button
          type="button"
          onClick={() => setMenuMovilAbierto((v) => !v)}
          className="rounded-lg p-2 text-oxy-blue hover:bg-oxy-ice"
          aria-label="Abrir menú"
        >
          {menuMovilAbierto ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Drawer móvil */}
      {menuMovilAbierto && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMenuMovilAbierto(false)}
          />
          <aside className="relative z-50 w-72 max-w-[85vw] bg-white p-5 shadow-xl">
            {contenidoMenu}
          </aside>
        </div>
      )}

      {/* Sidebar fija en escritorio */}
      <aside className="hidden w-72 shrink-0 border-r border-slate-200 bg-white p-5 lg:block">
        <div className="sticky top-5 h-[calc(100vh-2.5rem)]">{contenidoMenu}</div>
      </aside>
    </>
  );
}
