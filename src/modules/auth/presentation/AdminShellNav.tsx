"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ChevronDown,
  ExternalLink,
  Globe,
  LayoutGrid,
  LogOut,
  Menu,
  MessageCircle,
  Package,
  Search,
  Shield,
  X,
} from "lucide-react";
import { cn } from "@/core/utils/cn";
import { accionCerrarSesion } from "./actions";

export interface ConteosPanelAdmin {
  totalProductos: number;
  seccionesActivas: number;
  alertasCatalogo: number;
}

interface AdminShellNavProps {
  nombreUsuario: string;
  correoUsuario: string;
  conteos: ConteosPanelAdmin;
}

interface ItemNav {
  href: string;
  etiqueta: string;
  icono: React.ComponentType<{ className?: string }>;
  exacto: boolean;
  badge?: string | number;
  badgeColor?: string;
}

interface GrupoNav {
  id: string;
  titulo: string;
  items: ItemNav[];
}

export function AdminShellNav({
  nombreUsuario,
  correoUsuario,
  conteos,
}: AdminShellNavProps) {
  const pathname = usePathname();
  const [busqueda, setBusqueda] = useState("");
  const [drawerMovil, setDrawerMovil] = useState(false);
  const [gruposCerrados, setGruposCerrados] = useState<Record<string, boolean>>({});

  const grupos: GrupoNav[] = useMemo(
    () => [
      {
        id: "principal",
        titulo: "Principal",
        items: [
          {
            href: "/admin",
            etiqueta: "Resumen y Estadísticas",
            icono: BarChart3,
            exacto: true,
            badge: conteos.alertasCatalogo > 0 ? conteos.alertasCatalogo : undefined,
            badgeColor: "bg-amber-100 text-amber-800",
          },
        ],
      },
      {
        id: "tienda",
        titulo: "Catálogo y Página",
        items: [
          {
            href: "/admin/productos",
            etiqueta: "Mis Productos",
            icono: Package,
            exacto: false,
            badge: conteos.totalProductos,
            badgeColor: "bg-emerald-100 text-emerald-800",
          },
          {
            href: "/admin/secciones",
            etiqueta: "Partes de mi Página",
            icono: LayoutGrid,
            exacto: false,
            badge: conteos.seccionesActivas,
            badgeColor: "bg-violet-100 text-violet-800",
          },
        ],
      },
      {
        id: "canales",
        titulo: "Ventas y Canales",
        items: [
          {
            href: "/admin/whatsapp",
            etiqueta: "Mi WhatsApp",
            icono: MessageCircle,
            exacto: false,
            badge: "Activo",
            badgeColor: "bg-emerald-50 text-emerald-700",
          },
          {
            href: "/admin/configuracion",
            etiqueta: "Redes y Contacto",
            icono: Globe,
            exacto: false,
          },
        ],
      },
      {
        id: "sistema",
        titulo: "Cuenta",
        items: [
          {
            href: "/admin/seguridad",
            etiqueta: "Seguridad y Contraseña",
            icono: Shield,
            exacto: false,
          },
        ],
      },
    ],
    [conteos]
  );

  const gruposFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return grupos;
    return grupos
      .map((g) => ({
        ...g,
        items: g.items.filter((i) => i.etiqueta.toLowerCase().includes(q)),
      }))
      .filter((g) => g.items.length > 0);
  }, [grupos, busqueda]);

  const esActivo = (href: string, exacto: boolean) =>
    exacto ? pathname === href : pathname.startsWith(href);

  const iniciales = nombreUsuario
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  const contenidoSidebar = (
    <div className="flex h-full flex-col justify-between bg-[#fbfaf7] text-oxy-title">
      <div className="space-y-5 overflow-y-auto px-4 py-5">
        {/* Marca en Serif fiel al logo de OxygenCeuticals */}
        <Link
          href="/admin"
          onClick={() => setDrawerMovil(false)}
          className="flex items-center gap-3 px-2"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-oxy-blue text-sm font-bold text-white shadow-xs">
            O₂
          </div>
          <div className="min-w-0 leading-tight">
            <span className="block truncate font-serif text-lg font-semibold text-oxy-blue">
              OxygenCeuticals
            </span>
            <span className="block text-xs font-medium text-oxy-body">Panel Ecuador</span>
          </div>
        </Link>

        {/* Buscador rápido en sidebar estilo Filament */}
        <div className="relative px-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar apartado..."
            className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-9 pr-3 text-sm text-oxy-title outline-none transition placeholder:text-slate-400 focus:border-oxy-blue focus:ring-2 focus:ring-oxy-blue/15"
          />
        </div>

        {/* Navegación agrupada colapsable con badges vivos */}
        <nav className="space-y-5 px-1" aria-label="Menú principal del panel">
          {gruposFiltrados.map((grupo) => {
            const cerrado = Boolean(gruposCerrados[grupo.id]);
            return (
              <div key={grupo.id} className="space-y-1">
                <button
                  type="button"
                  onClick={() =>
                    setGruposCerrados((prev) => ({ ...prev, [grupo.id]: !cerrado }))
                  }
                  className="flex w-full cursor-pointer items-center justify-between px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-stone-500 hover:text-oxy-title"
                >
                  <span>{grupo.titulo}</span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 transition-transform",
                      cerrado ? "-rotate-90" : "rotate-0"
                    )}
                  />
                </button>

                {!cerrado && (
                  <div className="space-y-1">
                    {grupo.items.map((item) => {
                      const Icono = item.icono;
                      const activo = esActivo(item.href, item.exacto);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setDrawerMovil(false)}
                          className={cn(
                            "flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                            activo
                              ? "bg-oxy-blue/12 font-semibold text-oxy-blue shadow-[inset_3px_0_0_0_#355f8a]"
                              : "text-stone-700 hover:bg-stone-200/55 hover:text-oxy-title"
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <Icono
                              className={cn(
                                "h-[18px] w-[18px] shrink-0",
                                activo ? "text-oxy-blue" : "text-stone-500"
                              )}
                            />
                            <span className="truncate">{item.etiqueta}</span>
                          </span>

                          {item.badge !== undefined && (
                            <span
                              className={cn(
                                "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                                item.badgeColor ?? "bg-stone-200 text-stone-700"
                              )}
                            >
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Pie fijo: Ver página real + Perfil + Salir */}
      <div className="space-y-2.5 border-t border-stone-200/90 bg-white/80 p-4">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-oxy-blue/30 bg-oxy-ice px-3.5 py-2.5 text-sm font-semibold text-oxy-blue transition hover:bg-oxy-blue hover:text-white"
        >
          <span>Ver mi página web</span>
          <ExternalLink className="h-4 w-4" />
        </Link>

        <div className="flex items-center justify-between gap-2 rounded-xl bg-stone-100/80 px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-oxy-title text-xs font-bold text-white">
              {iniciales || "AD"}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-oxy-title">{nombreUsuario}</p>
              <p className="truncate text-[11px] text-stone-500">{correoUsuario}</p>
            </div>
          </div>

          <form action={accionCerrarSesion}>
            <button
              type="submit"
              title="Cerrar sesión"
              className="cursor-pointer rounded-lg p-2 text-stone-500 transition hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Barra superior responsiva para móvil y tablet (< lg) */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-stone-200 bg-white/95 px-4 py-3 backdrop-blur-sm lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerMovil(true)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-oxy-blue"
            aria-label="Abrir menú"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-serif text-lg font-semibold text-oxy-blue">
            OxygenCeuticals
          </span>
        </div>

        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full bg-oxy-blue px-3.5 py-2 text-xs font-semibold text-white"
        >
          <span>Mi Web</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </header>

      {/* Drawer móvil */}
      {drawerMovil && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setDrawerMovil(false)} />
          <aside className="relative z-50 h-full w-80 max-w-[86vw] shadow-2xl">
            <button
              type="button"
              onClick={() => setDrawerMovil(false)}
              className="absolute right-3 top-4 z-10 rounded-full bg-white p-2 text-stone-600 shadow-xs"
              aria-label="Cerrar menú"
            >
              <X className="h-5 w-5" />
            </button>
            {contenidoSidebar}
          </aside>
        </div>
      )}

      {/* Sidebar fija clásica en escritorio (lg+) */}
      <aside className="hidden w-72 shrink-0 border-r border-stone-200/90 lg:block">
        <div className="sticky top-0 h-screen">{contenidoSidebar}</div>
      </aside>
    </>
  );
}
