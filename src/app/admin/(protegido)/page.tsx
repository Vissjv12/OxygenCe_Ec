import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import {
  ChevronRight,
  Clock,
  Globe,
  LayoutGrid,
  MessageCircle,
  Package,
  Plus,
  Shield,
} from "lucide-react";
import { obtenerDb } from "@/core/db";
import {
  configuracionesSitio,
  imagenesProducto,
  productos,
  registrosAuditoria,
  seccionesSitio,
} from "@/core/db/schema";

export const dynamic = "force-dynamic";

const etiquetasActividad: Record<string, string> = {
  LOGIN_EXITOSO: "Iniciaste sesión en el panel",
  LOGOUT: "Cerraste sesión",
  CAMBIO_CONTRASENA: "Actualizaste tu contraseña",
  PRODUCTO_CREADO: "Agregaste un producto al catálogo",
  PRODUCTO_ACTUALIZADO: "Actualizaste un producto",
  PRODUCTO_ELIMINADO: "Eliminaste un producto",
  SECCION_ACTUALIZADA: "Modificaste las partes visibles de tu página",
  CONFIGURACION_ACTUALIZADA: "Actualizaste tu WhatsApp o datos de contacto",
};

export default async function AdminInicioPage() {
  const db = obtenerDb();

  const [resumenProductos, resumenFotos, resumenSecciones, cfgWhatsapp, actividadReciente] =
    await Promise.all([
      db
        .select({
          total: sql<number>`count(*)::int`,
          activos: sql<number>`count(*) filter (where ${productos.activo} = true)::int`,
        })
        .from(productos),
      db
        .select({
          conFoto: sql<number>`count(distinct ${imagenesProducto.productoId})::int`,
        })
        .from(imagenesProducto),
      db
        .select({
          total: sql<number>`count(*)::int`,
          activas: sql<number>`count(*) filter (where ${seccionesSitio.habilitada} = true)::int`,
        })
        .from(seccionesSitio),
      db
        .select({ valor: configuracionesSitio.valor })
        .from(configuracionesSitio)
        .where(eq(configuracionesSitio.clave, "whatsapp_numero"))
        .limit(1),
      db
        .select({
          id: registrosAuditoria.id,
          accion: registrosAuditoria.accion,
          creadoEn: registrosAuditoria.creadoEn,
        })
        .from(registrosAuditoria)
        .orderBy(desc(registrosAuditoria.creadoEn))
        .limit(6),
    ]);

  const totalProductos = resumenProductos[0]?.total ?? 0;
  const productosVisibles = resumenProductos[0]?.activos ?? 0;
  const productosConFoto = resumenFotos[0]?.conFoto ?? 0;
  const totalSecciones = resumenSecciones[0]?.total ?? 0;
  const seccionesVisibles = resumenSecciones[0]?.activas ?? 0;
  const numeroWhatsapp = cfgWhatsapp[0]?.valor || "Sin configurar";
  const whatsappPersonalizado =
    numeroWhatsapp !== "Sin configurar" && numeroWhatsapp !== "+593990000000";

  const porcentajeFotos =
    totalProductos > 0 ? Math.round((productosConFoto / totalProductos) * 100) : 0;
  const porcentajeSecciones =
    totalSecciones > 0 ? Math.round((seccionesVisibles / totalSecciones) * 100) : 0;

  const accesos = [
    {
      href: "/admin/productos",
      grupo: "Catálogo",
      titulo: "Mis Productos",
      valor: `${productosVisibles} visibles de ${totalProductos}`,
      descripcion: "Sube fotos, cambia precios en dólares, edita descripciones o importa desde Excel.",
      icono: Package,
    },
    {
      href: "/admin/whatsapp",
      grupo: "Ventas",
      titulo: "Mi WhatsApp",
      valor: numeroWhatsapp,
      descripcion: "Define a qué número llegan los clientes y el mensaje automático prellenado.",
      icono: MessageCircle,
    },
    {
      href: "/admin/secciones",
      grupo: "Diseño",
      titulo: "Partes de mi Página",
      valor: `${seccionesVisibles} de ${totalSecciones} activas`,
      descripcion: "Muestra u oculta bloques (incluyendo Tratamientos — Oxygen Ecuador) con vista previa.",
      icono: LayoutGrid,
    },
    {
      href: "/admin/configuracion",
      grupo: "Canales",
      titulo: "Redes y Contacto",
      valor: "Ecuador",
      descripcion: "Redirecciona iconos de Instagram/TikTok/Facebook, aviso superior y pie de página.",
      icono: Globe,
    },
    {
      href: "/admin/seguridad",
      grupo: "Acceso",
      titulo: "Mi Contraseña",
      valor: "Protegido",
      descripcion: "Cambia tu contraseña de acceso privado cuando lo necesites.",
      icono: Shield,
    },
  ];

  return (
    <div className="grid items-start gap-8 lg:grid-cols-12">
      {/* Columna Izquierda: Lista limpia de módulos estilo menú dinámico */}
      <div className="space-y-4 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-1">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-oxy-title">
              Centro de Control
            </h1>
            <p className="text-xs text-oxy-body">
              Elige un apartado para ver sus opciones y previsualizar cambios en tiempo real.
            </p>
          </div>
          <Link
            href="/admin/productos/nuevo"
            className="inline-flex items-center gap-1.5 rounded-full bg-oxy-blue px-5 py-2 text-xs font-semibold text-white transition hover:bg-oxy-blue-dark"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Nuevo Producto</span>
          </Link>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-oxy-blue">
            Opciones Principales
          </div>
          <div className="divide-y divide-slate-100">
            {accesos.map((item) => {
              const Icono = item.icono;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center justify-between gap-4 border-l-3 border-transparent px-5 py-4 transition hover:border-l-oxy-blue hover:bg-oxy-ice/60"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-oxy-blue transition group-hover:bg-oxy-blue group-hover:text-white">
                      <Icono className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-oxy-title group-hover:text-oxy-blue">
                        {item.titulo}
                      </p>
                      <p className="truncate text-xs text-oxy-body">{item.descripcion}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="hidden rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-oxy-title sm:inline-block">
                      {item.valor}
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-oxy-blue" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Columna Derecha: Panel de Estado Visual (inspirado en medidor visual de configuración) + Actividad */}
      <div className="space-y-5 lg:col-span-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-oxy-blue">
              Estado de tu Página en Vivo
            </p>
            <p className="mt-1 text-xs text-oxy-body">
              Resumen rápido de qué tan lista está tu tienda para recibir clientes en Ecuador.
            </p>
          </div>

          <div className="space-y-4">
            {/* Medidor 1: Productos con foto */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-oxy-title">Productos con fotos cargadas</span>
                <span className="font-semibold text-oxy-blue">
                  {productosConFoto} / {totalProductos} ({porcentajeFotos}%)
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-oxy-blue transition-all duration-500"
                  style={{ width: `${Math.max(porcentajeFotos, 4)}%` }}
                />
              </div>
            </div>

            {/* Medidor 2: Secciones encendidas */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-oxy-title">Partes activas en la portada</span>
                <span className="font-semibold text-oxy-blue">
                  {seccionesVisibles} / {totalSecciones}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${porcentajeSecciones}%` }}
                />
              </div>
            </div>

            {/* Estado WhatsApp */}
            <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-xs">
              <span className="font-medium text-oxy-title">WhatsApp configurado</span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-semibold ${
                  whatsappPersonalizado
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {whatsappPersonalizado ? numeroWhatsapp : "Usa tu número real"}
              </span>
            </div>
          </div>
        </div>

        {/* Actividad reciente */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-oxy-blue" />
            <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-oxy-title">
              Últimos cambios guardados
            </h2>
          </div>

          {actividadReciente.length === 0 ? (
            <p className="text-xs text-oxy-body">Todavía no hay actividad registrada.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {actividadReciente.map((ev) => (
                <li key={ev.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                  <span className="text-oxy-title">
                    {etiquetasActividad[ev.accion] ?? "Cambio guardado en el panel"}
                  </span>
                  <span className="shrink-0 text-[11px] text-oxy-body">
                    {new Intl.DateTimeFormat("es-EC", {
                      dateStyle: "short",
                      timeStyle: "short",
                    }).format(ev.creadoEn)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
