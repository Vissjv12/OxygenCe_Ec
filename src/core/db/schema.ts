import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export type ImagenElementoJson = {
  url: string;
  publicIdNube?: string;
  textoAlternativo?: string;
  ordenVisual: number;
};

// =============================================================================
// 1. AUTENTICACIÓN Y SEGURIDAD (1 Administrador + Sesiones + Auditoría MITRE)
// =============================================================================

export const usuariosAdmin = pgTable("usuarios_admin", {
  id: uuid("id").defaultRandom().primaryKey(),
  correo: varchar("correo", { length: 180 }).notNull().unique(),
  contrasenaHash: text("contrasena_hash").notNull(),
  nombre: varchar("nombre", { length: 120 }).notNull(),
  intentosFallidos: integer("intentos_fallidos").default(0).notNull(),
  bloqueadoHasta: timestamp("bloqueado_hasta", { withTimezone: true }),
  creadoEn: timestamp("creado_en", { withTimezone: true }).defaultNow().notNull(),
  actualizadoEn: timestamp("actualizado_en", { withTimezone: true }).defaultNow().notNull(),
});

export const sesionesAdmin = pgTable(
  "sesiones_admin",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    usuarioId: uuid("usuario_id")
      .notNull()
      .references(() => usuariosAdmin.id, { onDelete: "cascade" }),
    tokenHash: varchar("token_hash", { length: 128 }).notNull().unique(),
    direccionIp: varchar("direccion_ip", { length: 64 }),
    agenteUsuario: text("agente_usuario"),
    ultimaActividadEn: timestamp("ultima_actividad_en", { withTimezone: true })
      .defaultNow()
      .notNull(),
    expiraEn: timestamp("expira_en", { withTimezone: true }).notNull(),
    creadoEn: timestamp("creado_en", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("idx_sesiones_admin_usuario").on(t.usuarioId),
    index("idx_sesiones_admin_expira").on(t.expiraEn),
  ]
);

export const registrosAuditoria = pgTable(
  "registros_auditoria",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    usuarioId: uuid("usuario_id").references(() => usuariosAdmin.id, {
      onDelete: "set null",
    }),
    accion: varchar("accion", { length: 80 }).notNull(),
    tipoEntidad: varchar("tipo_entidad", { length: 60 }).notNull(),
    entidadId: varchar("entidad_id", { length: 100 }),
    detalleJson: jsonb("detalle_json").$type<Record<string, unknown>>().default({}).notNull(),
    direccionIp: varchar("direccion_ip", { length: 64 }),
    creadoEn: timestamp("creado_en", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("idx_auditoria_entidad").on(t.tipoEntidad, t.entidadId),
    index("idx_auditoria_fecha").on(t.creadoEn),
  ]
);

// =============================================================================
// 2. TAXONOMÍA DEL CATÁLOGO (Tipos de Producto, Líneas, Necesidades de Piel)
// =============================================================================

export const categorias = pgTable(
  "categorias",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 120 }).notNull().unique(),
    nombre: varchar("nombre", { length: 120 }).notNull(),
    descripcion: text("descripcion"),
    ordenVisual: integer("orden_visual").default(0).notNull(),
    activo: boolean("activo").default(true).notNull(),
    creadoEn: timestamp("creado_en", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("idx_categorias_orden").on(t.ordenVisual)]
);

export const lineasProducto = pgTable(
  "lineas_producto",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 120 }).notNull().unique(),
    nombre: varchar("nombre", { length: 120 }).notNull(),
    descripcion: text("descripcion"),
    ordenVisual: integer("orden_visual").default(0).notNull(),
    activo: boolean("activo").default(true).notNull(),
    creadoEn: timestamp("creado_en", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("idx_lineas_orden").on(t.ordenVisual)]
);

export const necesidadesPiel = pgTable(
  "necesidades_piel",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 120 }).notNull().unique(),
    nombre: varchar("nombre", { length: 120 }).notNull(),
    imagenUrl: text("imagen_url"),
    ordenVisual: integer("orden_visual").default(0).notNull(),
    activo: boolean("activo").default(true).notNull(),
    creadoEn: timestamp("creado_en", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("idx_necesidades_orden").on(t.ordenVisual)]
);

// =============================================================================
// 3. PRODUCTOS, GALERÍA Y PRESENTACIONES (Integridad Relacional ACID)
// =============================================================================

export const productos = pgTable(
  "productos",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 160 }).notNull().unique(),
    sku: varchar("sku", { length: 80 }).unique(),
    nombre: varchar("nombre", { length: 180 }).notNull(),
    resumenCorto: varchar("resumen_corto", { length: 400 }),
    detalles: text("detalles"),
    beneficios: text("beneficios"),
    modoUso: text("modo_uso"),
    ingredientesClave: text("ingredientes_clave"),
    ingredientesCompletos: text("ingredientes_completos"),
    precioBaseUsd: numeric("precio_base_usd", { precision: 10, scale: 2 }).notNull(),
    precioOfertaUsd: numeric("precio_oferta_usd", { precision: 10, scale: 2 }),
    mostrarPrecio: boolean("mostrar_precio").default(true).notNull(),
    estadoStock: varchar("estado_stock", { length: 24 }).default("disponible").notNull(),
    esDestacado: boolean("es_destacado").default(false).notNull(),
    esOferta: boolean("es_oferta").default(false).notNull(),
    activo: boolean("activo").default(true).notNull(),
    ordenVisual: integer("orden_visual").default(0).notNull(),
    categoriaId: uuid("categoria_id")
      .notNull()
      .references(() => categorias.id, { onDelete: "restrict" }),
    lineaId: uuid("linea_id").references(() => lineasProducto.id, {
      onDelete: "set null",
    }),
    metadatosExtra: jsonb("metadatos_extra").$type<Record<string, unknown>>().default({}).notNull(),
    creadoEn: timestamp("creado_en", { withTimezone: true }).defaultNow().notNull(),
    actualizadoEn: timestamp("actualizado_en", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    check("chk_producto_precio_base_positivo", sql`${t.precioBaseUsd} >= 0`),
    check(
      "chk_producto_precio_oferta_valido",
      sql`${t.precioOfertaUsd} IS NULL OR (${t.precioOfertaUsd} >= 0 AND ${t.precioOfertaUsd} < ${t.precioBaseUsd})`
    ),
    check(
      "chk_producto_estado_stock",
      sql`${t.estadoStock} IN ('disponible', 'pocas_unidades', 'agotado')`
    ),
    index("idx_productos_categoria").on(t.categoriaId),
    index("idx_productos_linea").on(t.lineaId),
    index("idx_productos_activos_destacados").on(t.activo, t.esDestacado, t.ordenVisual),
  ]
);

export const imagenesProducto = pgTable(
  "imagenes_producto",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productoId: uuid("producto_id")
      .notNull()
      .references(() => productos.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    publicIdNube: varchar("public_id_nube", { length: 255 }),
    textoAlternativo: varchar("texto_alternativo", { length: 200 }),
    ordenVisual: integer("orden_visual").default(0).notNull(),
    esPrincipal: boolean("es_principal").default(false).notNull(),
    creadoEn: timestamp("creado_en", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("idx_imagenes_producto_orden").on(t.productoId, t.ordenVisual),
    uniqueIndex("uq_imagen_principal_producto")
      .on(t.productoId)
      .where(sql`${t.esPrincipal} = true`),
  ]
);

export const variantesProducto = pgTable(
  "variantes_producto",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    productoId: uuid("producto_id")
      .notNull()
      .references(() => productos.id, { onDelete: "cascade" }),
    etiqueta: varchar("etiqueta", { length: 80 }).notNull(),
    precioUsd: numeric("precio_usd", { precision: 10, scale: 2 }).notNull(),
    disponible: boolean("disponible").default(true).notNull(),
    ordenVisual: integer("orden_visual").default(0).notNull(),
  },
  (t) => [
    check("chk_variante_precio_positivo", sql`${t.precioUsd} >= 0`),
    index("idx_variantes_producto_orden").on(t.productoId, t.ordenVisual),
  ]
);

export const productoNecesidades = pgTable(
  "producto_necesidades",
  {
    productoId: uuid("producto_id")
      .notNull()
      .references(() => productos.id, { onDelete: "cascade" }),
    necesidadId: uuid("necesidad_id")
      .notNull()
      .references(() => necesidadesPiel.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.productoId, t.necesidadId] })]
);

// =============================================================================
// 4. SECCIONES EXTENSIBLES (Híbrido SQL + JSONB para Módulos Futuros ON/OFF)
// =============================================================================

export const seccionesSitio = pgTable(
  "secciones_sitio",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    clave: varchar("clave", { length: 80 }).notNull().unique(),
    tipoModulo: varchar("tipo_modulo", { length: 40 }).notNull(),
    titulo: varchar("titulo", { length: 160 }).notNull(),
    subtitulo: varchar("subtitulo", { length: 300 }),
    ubicacion: varchar("ubicacion", { length: 20 }).default("inicio").notNull(),
    habilitada: boolean("habilitada").default(true).notNull(),
    ordenVisual: integer("orden_visual").default(0).notNull(),
    configuracionJson: jsonb("configuracion_json")
      .$type<Record<string, unknown>>()
      .default({})
      .notNull(),
    actualizadoEn: timestamp("actualizado_en", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    check("chk_seccion_ubicacion", sql`${t.ubicacion} IN ('inicio', 'menu', 'ambos')`),
    index("idx_secciones_habilitadas_orden").on(t.habilitada, t.ordenVisual),
  ]
);

export const elementosSeccion = pgTable(
  "elementos_seccion",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    seccionId: uuid("seccion_id")
      .notNull()
      .references(() => seccionesSitio.id, { onDelete: "cascade" }),
    slug: varchar("slug", { length: 140 }),
    titulo: varchar("titulo", { length: 180 }).notNull(),
    subtitulo: varchar("subtitulo", { length: 300 }),
    descripcion: text("descripcion"),
    imagenesJson: jsonb("imagenes_json").$type<ImagenElementoJson[]>().default([]).notNull(),
    textoBoton: varchar("texto_boton", { length: 80 }),
    tipoRedireccion: varchar("tipo_redireccion", { length: 24 }).default("whatsapp").notNull(),
    urlDestino: text("url_destino"),
    datosExtra: jsonb("datos_extra").$type<Record<string, unknown>>().default({}).notNull(),
    ordenVisual: integer("orden_visual").default(0).notNull(),
    activo: boolean("activo").default(true).notNull(),
    creadoEn: timestamp("creado_en", { withTimezone: true }).defaultNow().notNull(),
    actualizadoEn: timestamp("actualizado_en", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    check(
      "chk_elemento_tipo_redireccion",
      sql`${t.tipoRedireccion} IN ('whatsapp', 'url_externa', 'ruta_interna')`
    ),
    index("idx_elementos_seccion_orden").on(t.seccionId, t.activo, t.ordenVisual),
  ]
);

// =============================================================================
// 5. VARIABLES GLOBALES, WHATSAPP E ICONOS REDIRECCIONADOS
// =============================================================================

export const configuracionesSitio = pgTable(
  "configuraciones_sitio",
  {
    clave: varchar("clave", { length: 80 }).primaryKey(),
    grupo: varchar("grupo", { length: 32 }).notNull(),
    valor: text("valor").default("").notNull(),
    actualizadoEn: timestamp("actualizado_en", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    check(
      "chk_configuracion_grupo",
      sql`${t.grupo} IN ('whatsapp', 'redes', 'contacto', 'anuncio', 'marca')`
    ),
    index("idx_configuraciones_grupo").on(t.grupo),
  ]
);

// =============================================================================
// 6. ANALÍTICA ANÓNIMA DE PRODUCTOS Y CLICS WHATSAPP (Sin datos personales)
// =============================================================================

export const eventosAnalitica = pgTable(
  "eventos_analitica",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    tipo: varchar("tipo", { length: 40 }).notNull(),
    productoId: uuid("producto_id").references(() => productos.id, {
      onDelete: "set null",
    }),
    referencia: varchar("referencia", { length: 180 }),
    creadoEn: timestamp("creado_en", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    check(
      "chk_evento_analitica_tipo",
      sql`${t.tipo} IN ('visita_producto', 'clic_whatsapp_producto', 'clic_whatsapp_general', 'visita_seccion', 'quiz_completado', 'busqueda')`
    ),
    index("idx_analitica_tipo_fecha").on(t.tipo, t.creadoEn),
    index("idx_analitica_producto").on(t.productoId),
  ]
);
