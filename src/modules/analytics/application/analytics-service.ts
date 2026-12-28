import { asc, desc, eq, gte, sql } from "drizzle-orm";
import { obtenerDb } from "@/core/db";
import {
  categorias,
  configuracionesSitio,
  eventosAnalitica,
  imagenesProducto,
  productos,
  registrosAuditoria,
  seccionesSitio,
} from "@/core/db/schema";

export interface PuntoSerieDiaria {
  fechaIso: string;
  etiqueta: string;
  vistas: number;
  clicsWhatsapp: number;
}

export interface ResumenCategoriaStats {
  categoriaId: string;
  nombre: string;
  totalProductos: number;
  visibles: number;
  consultas: number;
}

export interface ProductoConAlerta {
  id: string;
  nombre: string;
  categoriaId: string;
  categoriaNombre: string;
  precioBaseUsd: string;
  activo: boolean;
  estadoStock: string;
  totalFotos: number;
  motivo: string;
  severidad: "amber" | "red" | "slate";
}

export interface EventoAuditoriaResumen {
  id: string;
  accion: string;
  creadoEnIso: string;
}

export interface DatosDashboardEstadisticas {
  kpis: {
    totalProductos: number;
    productosVisibles: number;
    precioPromedioUsd: number;
    seccionesActivas: number;
    totalSecciones: number;
    vistas30d: number;
    clicsWhatsapp30d: number;
    tasaConversionPct: number;
    productosSinFoto: number;
    totalAlertas: number;
    numeroWhatsapp: string;
  };
  serie30Dias: PuntoSerieDiaria[];
  porCategoria: ResumenCategoriaStats[];
  productosAtencion: ProductoConAlerta[];
  actividadReciente: EventoAuditoriaResumen[];
}

export async function obtenerDatosDashboardEstadisticas(): Promise<DatosDashboardEstadisticas> {
  const db = obtenerDb();
  const hace30Dias = new Date();
  hace30Dias.setHours(0, 0, 0, 0);
  hace30Dias.setDate(hace30Dias.getDate() - 29);

  const [
    listaProductos,
    conteoFotos,
    listaCategorias,
    listaSecciones,
    eventosRecientes,
    cfgWhatsapp,
    auditoria,
  ] = await Promise.all([
    db
      .select({
        id: productos.id,
        nombre: productos.nombre,
        categoriaId: productos.categoriaId,
        categoriaNombre: categorias.nombre,
        precioBaseUsd: productos.precioBaseUsd,
        activo: productos.activo,
        estadoStock: productos.estadoStock,
      })
      .from(productos)
      .innerJoin(categorias, eq(productos.categoriaId, categorias.id))
      .orderBy(asc(productos.nombre)),
    db
      .select({
        productoId: imagenesProducto.productoId,
        total: sql<number>`count(*)::int`,
      })
      .from(imagenesProducto)
      .groupBy(imagenesProducto.productoId),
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
      .limit(6),
  ]);

  const fotosPorProd = new Map(conteoFotos.map((f) => [f.productoId, f.total]));
  const catPorProd = new Map(listaProductos.map((p) => [p.id, p.categoriaId]));

  // Construir serie de 30 días continuos (con ceros donde no hubo tráfico aún)
  const serieMapa = new Map<string, { vistas: number; clicsWhatsapp: number }>();
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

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
    serieMapa.set(fechaIso, { vistas: 0, clicsWhatsapp: 0 });
  }

  let vistas30d = 0;
  let clicsWhatsapp30d = 0;
  const consultasPorCategoria = new Map<string, number>();

  for (const ev of eventosRecientes) {
    const claveDia = ev.creadoEn.toISOString().slice(0, 10);
    const cubo = serieMapa.get(claveDia);

    if (ev.tipo === "visita_producto") {
      vistas30d += 1;
      if (cubo) cubo.vistas += 1;
    } else if (ev.tipo === "clic_whatsapp_producto" || ev.tipo === "clic_whatsapp_general") {
      clicsWhatsapp30d += 1;
      if (cubo) cubo.clicsWhatsapp += 1;
      if (ev.productoId) {
        const catId = catPorProd.get(ev.productoId);
        if (catId) {
          consultasPorCategoria.set(catId, (consultasPorCategoria.get(catId) ?? 0) + 1);
        }
      }
    }
  }

  const serie30Dias: PuntoSerieDiaria[] = diasOrdenados.map((d) => {
    const valores = serieMapa.get(d.fechaIso) ?? { vistas: 0, clicsWhatsapp: 0 };
    return {
      fechaIso: d.fechaIso,
      etiqueta: d.etiqueta,
      vistas: valores.vistas,
      clicsWhatsapp: valores.clicsWhatsapp,
    };
  });

  // Agrupación por categoría
  const porCategoria: ResumenCategoriaStats[] = listaCategorias.map((cat) => {
    const prodsCat = listaProductos.filter((p) => p.categoriaId === cat.id);
    return {
      categoriaId: cat.id,
      nombre: cat.nombre,
      totalProductos: prodsCat.length,
      visibles: prodsCat.filter((p) => p.activo).length,
      consultas: consultasPorCategoria.get(cat.id) ?? 0,
    };
  });

  // Productos que requieren atención (sin foto, agotados, pocas unidades u ocultos)
  const productosAtencion: ProductoConAlerta[] = [];
  let productosSinFoto = 0;

  for (const p of listaProductos) {
    const totalFotos = fotosPorProd.get(p.id) ?? 0;
    if (totalFotos === 0) productosSinFoto += 1;

    if (p.estadoStock === "agotado") {
      productosAtencion.push({
        ...p,
        totalFotos,
        motivo: "Marcado como agotado",
        severidad: "red",
      });
    } else if (totalFotos === 0) {
      productosAtencion.push({
        ...p,
        totalFotos,
        motivo: "Falta subir fotos reales",
        severidad: "amber",
      });
    } else if (p.estadoStock === "pocas_unidades") {
      productosAtencion.push({
        ...p,
        totalFotos,
        motivo: "Pocas unidades disponibles",
        severidad: "amber",
      });
    } else if (!p.activo) {
      productosAtencion.push({
        ...p,
        totalFotos,
        motivo: "Guardado como oculto (borrador)",
        severidad: "slate",
      });
    }
  }

  const totalProductos = listaProductos.length;
  const productosVisibles = listaProductos.filter((p) => p.activo).length;
  const sumaPrecios = listaProductos.reduce((acc, p) => acc + Number(p.precioBaseUsd), 0);
  const precioPromedioUsd = totalProductos > 0 ? sumaPrecios / totalProductos : 0;
  const tasaConversionPct =
    vistas30d > 0 ? Math.min(100, Math.round((clicsWhatsapp30d / vistas30d) * 1000) / 10) : 0;

  return {
    kpis: {
      totalProductos,
      productosVisibles,
      precioPromedioUsd,
      seccionesActivas: listaSecciones.filter((s) => s.habilitada).length,
      totalSecciones: listaSecciones.length,
      vistas30d,
      clicsWhatsapp30d,
      tasaConversionPct,
      productosSinFoto,
      totalAlertas: productosAtencion.length,
      numeroWhatsapp: cfgWhatsapp[0]?.valor || "Sin configurar",
    },
    serie30Dias,
    porCategoria,
    productosAtencion,
    actividadReciente: auditoria.map((a) => ({
      id: a.id,
      accion: a.accion,
      creadoEnIso: a.creadoEn.toISOString(),
    })),
  };
}
