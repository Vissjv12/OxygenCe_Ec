import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import {
  ArrowRight,
  Clock,
  Globe,
  LayoutGrid,
  MessageCircle,
  Package,
  Plus,
} from "lucide-react";
import { obtenerDb } from "@/core/db";
import {
  configuracionesSitio,
  productos,
  registrosAuditoria,
  seccionesSitio,
} from "@/core/db/schema";

const etiquetasActividad: Record<string, string> = {
  LOGIN_EXITOSO: "Iniciaste sesión en el panel",
  LOGOUT: "Cerraste sesión",
  CAMBIO_CONTRASENA: "Actualizaste tu contraseña",
  PRODUCTO_CREADO: "Agregaste un nuevo producto",
  PRODUCTO_ACTUALIZADO: "Editaste un producto",
  PRODUCTO_ELIMINADO: "Eliminaste un producto",
  SECCION_ACTUALIZADA: "Cambiaste las partes visibles de tu página",
  CONFIGURACION_ACTUALIZADA: "Actualizaste tu WhatsApp o datos de contacto",
};

export const dynamic = "force-dynamic";

export default async function AdminInicioPage() {
  const db = obtenerDb();

  const [resumenProductos, resumenSecciones, cfgWhatsapp, actividadReciente] = await Promise.all([
    db
      .select({
        total: sql<number>`count(*)::int`,
        activos: sql<number>`count(*) filter (where ${productos.activo} = true)::int`,
      })
      .from(productos),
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
  const totalSecciones = resumenSecciones[0]?.total ?? 0;
  const seccionesVisibles = resumenSecciones[0]?.activas ?? 0;
  const numeroWhatsapp = cfgWhatsapp[0]?.valor || "Sin configurar";

  return (
    <div className="space-y-8">
      {/* Cabecera amigable */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-oxy-blue">
            Bienvenido a tu panel
          </p>
          <h1 className="mt-1 text-2xl font-bold text-oxy-title">
            Administra tu página de OxygenCeuticals Ecuador
          </h1>
          <p className="mt-1 text-sm text-oxy-body">
            Desde aquí controlas tus productos, precios, fotos, tu WhatsApp y las partes visibles de
            la web.
          </p>
        </div>

        <Link
          href="/admin/productos"
          className="inline-flex items-center gap-2 rounded-[25px] bg-oxy-blue px-6 py-3 text-sm font-semibold text-white transition hover:bg-oxy-blue-dark"
        >
          <Plus className="h-4 w-4" />
          <span>Ir a Mis Productos</span>
        </Link>
      </div>

      {/* 3 Tarjetas de resumen visuales */}
      <div className="grid gap-5 md:grid-cols-3">
        <Link
          href="/admin/productos"
          className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-oxy-blue/50 hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-oxy-ice text-oxy-blue">
              <Package className="h-5 w-5" />
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-oxy-blue" />
          </div>
          <p className="mt-4 text-sm font-medium text-oxy-body">Productos visibles en tu web</p>
          <p className="mt-1 text-3xl font-bold text-oxy-title">
            {productosVisibles}{" "}
            <span className="text-sm font-normal text-oxy-body">de {totalProductos}</span>
          </p>
        </Link>

        <Link
          href="/admin/secciones"
          className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-oxy-blue/50 hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-oxy-ice text-oxy-blue">
              <LayoutGrid className="h-5 w-5" />
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-oxy-blue" />
          </div>
          <p className="mt-4 text-sm font-medium text-oxy-body">Partes activas en tu página</p>
          <p className="mt-1 text-3xl font-bold text-oxy-title">
            {seccionesVisibles}{" "}
            <span className="text-sm font-normal text-oxy-body">de {totalSecciones}</span>
          </p>
        </Link>

        <Link
          href="/admin/whatsapp"
          className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-oxy-blue/50 hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <MessageCircle className="h-5 w-5" />
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-oxy-blue" />
          </div>
          <p className="mt-4 text-sm font-medium text-oxy-body">WhatsApp de ventas activo</p>
          <p className="mt-1 truncate text-xl font-bold text-oxy-title">{numeroWhatsapp}</p>
        </Link>
      </div>

      {/* Accesos directos + Actividad reciente */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-oxy-title">¿Qué quieres hacer ahora?</h2>
          <div className="space-y-2.5">
            <Link
              href="/admin/whatsapp"
              className="flex items-center justify-between rounded-xl border border-slate-200 p-4 transition hover:bg-oxy-ice"
            >
              <div className="flex items-center gap-3">
                <MessageCircle className="h-5 w-5 text-emerald-600" />
                <div>
                  <p className="text-sm font-semibold text-oxy-title">Cambiar número o mensaje de WhatsApp</p>
                  <p className="text-xs text-oxy-body">Define cómo te escriben tus clientes al elegir un producto</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-oxy-blue" />
            </Link>

            <Link
              href="/admin/secciones"
              className="flex items-center justify-between rounded-xl border border-slate-200 p-4 transition hover:bg-oxy-ice"
            >
              <div className="flex items-center gap-3">
                <LayoutGrid className="h-5 w-5 text-oxy-blue" />
                <div>
                  <p className="text-sm font-semibold text-oxy-title">Mostrar u ocultar partes de la página</p>
                  <p className="text-xs text-oxy-body">Activa o desactiva bloques como Tratamientos o Nosotros</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-oxy-blue" />
            </Link>

            <Link
              href="/admin/configuracion"
              className="flex items-center justify-between rounded-xl border border-slate-200 p-4 transition hover:bg-oxy-ice"
            >
              <div className="flex items-center gap-3">
                <Globe className="h-5 w-5 text-oxy-blue" />
                <div>
                  <p className="text-sm font-semibold text-oxy-title">Actualizar tus redes sociales y contacto</p>
                  <p className="text-xs text-oxy-body">Instagram, TikTok, aviso superior y correo en Ecuador</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-oxy-blue" />
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-oxy-blue" />
            <h2 className="text-base font-bold text-oxy-title">Últimos cambios realizados</h2>
          </div>
          {actividadReciente.length === 0 ? (
            <p className="text-sm text-oxy-body">Todavía no hay actividad registrada.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {actividadReciente.map((evento) => (
                <li key={evento.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="text-oxy-title">
                    {etiquetasActividad[evento.accion] ?? "Cambio guardado en el panel"}
                  </span>
                  <span className="shrink-0 text-xs text-oxy-body">
                    {new Intl.DateTimeFormat("es-EC", {
                      dateStyle: "short",
                      timeStyle: "short",
                    }).format(evento.creadoEn)}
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
