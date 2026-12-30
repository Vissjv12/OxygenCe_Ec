import { asc, desc, eq, gte } from "drizzle-orm";
import { obtenerDb } from "@/core/db";
import {
  categorias,
  configuracionesSitio,
  eventosAnalitica,
  productos,
  registrosAuditoria,
  seccionesSitio,
} from "@/core/db/schema";

export interface PuntoSerieDiaria {
  fechaIso: string;
  etiqueta: string;
  vistas: number;
  clicsWhatsapp: number;
  visitasSecciones: number;
}

export interface EstadisticaProducto {
  id: string;
  nombre: string;
  categoriaId: string;
  categoriaNombre: string;
  precioBaseUsd: string;
  vistas7d: number;
  vistas14d: number;
  vistas30d: number;
  whatsapp7d: number;
  whatsapp14d: number;
  whatsapp30d: number;
}

export interface EstadisticaSeccion {
  nombre: string;
  visitas7d: number;
  visitas14d: number;
  visitas30d: number;
}

export interface EventoAuditoriaResumen {
  id: string;
  accion: string;
  creadoEnIso: string;
}

export interface DatosDashboardEstadisticas {
  kpis: {
    totalProductos: number;
    seccionesActivas: number;
    totalSecciones: number;
    numeroWhatsapp: string;
  };
  categorias: { id: string; nombre: string }[];
  serie30Dias: PuntoSerieDiaria[];
  rankingProductos: EstadisticaProducto[];
  visitasPorSeccion: EstadisticaSeccion[];
  actividadReciente: EventoAuditoriaResumen[];
}

export async function obtenerDatosDashboardEstadisticas(): Promise<DatosDashboardEstadisticas> {
  const db = obtenerDb();
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const hace30Dias = new Date(hoy);
  hace30Dias.setDate(hoy.getDate() - 29);

  const hace14Dias = new Date(hoy);
  hace14Dias.setDate(hoy.getDate() - 13);

  const hace7Dias = new Date(hoy);
  hace7Dias.setDate(hoy.getDate() - 6);

  const [listaProductos, listaCategorias, listaSecciones, eventosRecientes, cfgWhatsapp, auditoria] =
    await Promise.all([
      db
        .select({
          id: productos.id,
          nombre: productos.nombre,
          categoriaId: productos.categoriaId,
          categoriaNombre: categorias.nombre,
          precioBaseUsd: productos.precioBaseUsd,
        })
        .from(productos)
        .innerJoin(categorias, eq(productos.categoriaId, categorias.id))
        .orderBy(asc(productos.nombre)),
      db
        .select({ id: categorias.id, nombre: categorias.nombre })
        .from(categorias)
        .where(eq(categorias.activo, true))
        .orderBy(asc(categorias.ordenVisual)),
      db.select({ habilitada: seccionesSitio.habilitada }).from(seccionesSitio),
      db
        .select({
          tipo: eventosAnalitica.tipo,
          productoId: eventosAnalitica.productoId,
          referencia: eventosAnalitica.referencia,
          creadoEn: eventosAnalitica.creadoEn,
        })
        .from(eventosAnalitica)
        .where(gte(eventosAnalitica.creadoEn, hace30Dias)),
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
        .limit(5),
    ]);

  // Serie de 30 días continuos
  const serieMapa = new Map<
    string,
    { vistas: number; clicsWhatsapp: number; visitasSecciones: number }
  >();
  const diasOrdenados: { fechaIso: string; etiqueta: string }[] = [];
  for (let i = 29; i >= 0; i -= 1) {
    const d = new Date(hoy);
    d.setDate(hoy.getDate() - i);
    const fechaIso = d.toISOString().slice(0, 10);
    const etiqueta = new Intl.DateTimeFormat("es-EC", {
      day: "2-digit",
      month: "short",
    }).format(d);
    diasOrdenados.push({ fechaIso, etiqueta });
    serieMapa.set(fechaIso, { vistas: 0, clicsWhatsapp: 0, visitasSecciones: 0 });
  }

  // Contadores por producto y por sección
  const statsPorProducto = new Map<
    string,
    {
      vistas7d: number;
      vistas14d: number;
      vistas30d: number;
      whatsapp7d: number;
      whatsapp14d: number;
      whatsapp30d: number;
    }
  >();

  const statsPorSeccion = new Map<
    string,
    { visitas7d: number; visitas14d: number; visitas30d: number }
  >();

  for (const ev of eventosRecientes) {
    const fecha = ev.creadoEn;
    const claveDia = fecha.toISOString().slice(0, 10);
    const cubo = serieMapa.get(claveDia);
    const en14 = fecha >= hace14Dias;
    const en7 = fecha >= hace7Dias;

    if (ev.tipo === "visita_producto") {
      if (cubo) cubo.vistas += 1;
      if (ev.productoId) {
        const reg = statsPorProducto.get(ev.productoId) ?? {
          vistas7d: 0,
          vistas14d: 0,
          vistas30d: 0,
          whatsapp7d: 0,
          whatsapp14d: 0,
          whatsapp30d: 0,
        };
        reg.vistas30d += 1;
        if (en14) reg.vistas14d += 1;
        if (en7) reg.vistas7d += 1;
        statsPorProducto.set(ev.productoId, reg);
      }
    } else if (ev.tipo === "clic_whatsapp_producto" || ev.tipo === "clic_whatsapp_general") {
      if (cubo) cubo.clicsWhatsapp += 1;
      if (ev.productoId) {
        const reg = statsPorProducto.get(ev.productoId) ?? {
          vistas7d: 0,
          vistas14d: 0,
          vistas30d: 0,
          whatsapp7d: 0,
          whatsapp14d: 0,
          whatsapp30d: 0,
        };
        reg.whatsapp30d += 1;
        if (en14) reg.whatsapp14d += 1;
        if (en7) reg.whatsapp7d += 1;
        statsPorProducto.set(ev.productoId, reg);
      }
    } else if (ev.tipo === "visita_seccion" || ev.tipo === "quiz_completado") {
      if (cubo) cubo.visitasSecciones += 1;
      const nombreSeccion =
        ev.tipo === "quiz_completado"
          ? "Quiz de Recomendación (Completado)"
          : ev.referencia?.trim() || "Portada (Inicio)";
      const reg = statsPorSeccion.get(nombreSeccion) ?? {
        visitas7d: 0,
        visitas14d: 0,
        visitas30d: 0,
      };
      reg.visitas30d += 1;
      if (en14) reg.visitas14d += 1;
      if (en7) reg.visitas7d += 1;
      statsPorSeccion.set(nombreSeccion, reg);
    }
  }

  const serie30Dias: PuntoSerieDiaria[] = diasOrdenados.map((d) => {
    const valores = serieMapa.get(d.fechaIso) ?? {
      vistas: 0,
      clicsWhatsapp: 0,
      visitasSecciones: 0,
    };
    return {
      fechaIso: d.fechaIso,
      etiqueta: d.etiqueta,
      ...valores,
    };
  });

  const rankingProductos: EstadisticaProducto[] = listaProductos.map((p) => {
    const s = statsPorProducto.get(p.id) ?? {
      vistas7d: 0,
      vistas14d: 0,
      vistas30d: 0,
      whatsapp7d: 0,
      whatsapp14d: 0,
      whatsapp30d: 0,
    };
    return {
      ...p,
      ...s,
    };
  });

  const visitasPorSeccion: EstadisticaSeccion[] = Array.from(statsPorSeccion.entries())
    .map(([nombre, v]) => ({ nombre, ...v }))
    .sort((a, b) => b.visitas30d - a.visitas30d);

  return {
    kpis: {
      totalProductos: listaProductos.length,
      seccionesActivas: listaSecciones.filter((s) => s.habilitada).length,
      totalSecciones: listaSecciones.length,
      numeroWhatsapp: cfgWhatsapp[0]?.valor || "Sin configurar",
    },
    categorias: listaCategorias,
    serie30Dias,
    rankingProductos,
    visitasPorSeccion,
    actividadReciente: auditoria.map((a) => ({
      id: a.id,
      accion: a.accion,
      creadoEnIso: a.creadoEn.toISOString(),
    })),
  };
}
