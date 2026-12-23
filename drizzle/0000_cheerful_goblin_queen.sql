CREATE TABLE "categorias" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(120) NOT NULL,
	"nombre" varchar(120) NOT NULL,
	"descripcion" text,
	"orden_visual" integer DEFAULT 0 NOT NULL,
	"activo" boolean DEFAULT true NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "categorias_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "configuraciones_sitio" (
	"clave" varchar(80) PRIMARY KEY NOT NULL,
	"grupo" varchar(32) NOT NULL,
	"valor" text DEFAULT '' NOT NULL,
	"actualizado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_configuracion_grupo" CHECK ("configuraciones_sitio"."grupo" IN ('whatsapp', 'redes', 'contacto', 'anuncio', 'marca'))
);
--> statement-breakpoint
CREATE TABLE "elementos_seccion" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"seccion_id" uuid NOT NULL,
	"slug" varchar(140),
	"titulo" varchar(180) NOT NULL,
	"subtitulo" varchar(300),
	"descripcion" text,
	"imagenes_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"texto_boton" varchar(80),
	"tipo_redireccion" varchar(24) DEFAULT 'whatsapp' NOT NULL,
	"url_destino" text,
	"datos_extra" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"orden_visual" integer DEFAULT 0 NOT NULL,
	"activo" boolean DEFAULT true NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"actualizado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_elemento_tipo_redireccion" CHECK ("elementos_seccion"."tipo_redireccion" IN ('whatsapp', 'url_externa', 'ruta_interna'))
);
--> statement-breakpoint
CREATE TABLE "imagenes_producto" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"producto_id" uuid NOT NULL,
	"url" text NOT NULL,
	"public_id_nube" varchar(255),
	"texto_alternativo" varchar(200),
	"orden_visual" integer DEFAULT 0 NOT NULL,
	"es_principal" boolean DEFAULT false NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lineas_producto" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(120) NOT NULL,
	"nombre" varchar(120) NOT NULL,
	"descripcion" text,
	"orden_visual" integer DEFAULT 0 NOT NULL,
	"activo" boolean DEFAULT true NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "lineas_producto_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "necesidades_piel" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(120) NOT NULL,
	"nombre" varchar(120) NOT NULL,
	"imagen_url" text,
	"orden_visual" integer DEFAULT 0 NOT NULL,
	"activo" boolean DEFAULT true NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "necesidades_piel_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "producto_necesidades" (
	"producto_id" uuid NOT NULL,
	"necesidad_id" uuid NOT NULL,
	CONSTRAINT "producto_necesidades_producto_id_necesidad_id_pk" PRIMARY KEY("producto_id","necesidad_id")
);
--> statement-breakpoint
CREATE TABLE "productos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" varchar(160) NOT NULL,
	"sku" varchar(80),
	"nombre" varchar(180) NOT NULL,
	"resumen_corto" varchar(400),
	"detalles" text,
	"beneficios" text,
	"modo_uso" text,
	"ingredientes_clave" text,
	"ingredientes_completos" text,
	"precio_base_usd" numeric(10, 2) NOT NULL,
	"precio_oferta_usd" numeric(10, 2),
	"mostrar_precio" boolean DEFAULT true NOT NULL,
	"estado_stock" varchar(24) DEFAULT 'disponible' NOT NULL,
	"es_destacado" boolean DEFAULT false NOT NULL,
	"es_oferta" boolean DEFAULT false NOT NULL,
	"activo" boolean DEFAULT true NOT NULL,
	"orden_visual" integer DEFAULT 0 NOT NULL,
	"categoria_id" uuid NOT NULL,
	"linea_id" uuid,
	"metadatos_extra" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"actualizado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "productos_slug_unique" UNIQUE("slug"),
	CONSTRAINT "productos_sku_unique" UNIQUE("sku"),
	CONSTRAINT "chk_producto_precio_base_positivo" CHECK ("productos"."precio_base_usd" >= 0),
	CONSTRAINT "chk_producto_precio_oferta_valido" CHECK ("productos"."precio_oferta_usd" IS NULL OR ("productos"."precio_oferta_usd" >= 0 AND "productos"."precio_oferta_usd" < "productos"."precio_base_usd")),
	CONSTRAINT "chk_producto_estado_stock" CHECK ("productos"."estado_stock" IN ('disponible', 'pocas_unidades', 'agotado'))
);
--> statement-breakpoint
CREATE TABLE "registros_auditoria" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"usuario_id" uuid,
	"accion" varchar(80) NOT NULL,
	"tipo_entidad" varchar(60) NOT NULL,
	"entidad_id" varchar(100),
	"detalle_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"direccion_ip" varchar(64),
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "secciones_sitio" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"clave" varchar(80) NOT NULL,
	"tipo_modulo" varchar(40) NOT NULL,
	"titulo" varchar(160) NOT NULL,
	"subtitulo" varchar(300),
	"ubicacion" varchar(20) DEFAULT 'inicio' NOT NULL,
	"habilitada" boolean DEFAULT true NOT NULL,
	"orden_visual" integer DEFAULT 0 NOT NULL,
	"configuracion_json" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"actualizado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "secciones_sitio_clave_unique" UNIQUE("clave"),
	CONSTRAINT "chk_seccion_ubicacion" CHECK ("secciones_sitio"."ubicacion" IN ('inicio', 'menu', 'ambos'))
);
--> statement-breakpoint
CREATE TABLE "sesiones_admin" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"usuario_id" uuid NOT NULL,
	"token_hash" varchar(128) NOT NULL,
	"direccion_ip" varchar(64),
	"agente_usuario" text,
	"expira_en" timestamp with time zone NOT NULL,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sesiones_admin_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "usuarios_admin" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"correo" varchar(180) NOT NULL,
	"contrasena_hash" text NOT NULL,
	"nombre" varchar(120) NOT NULL,
	"intentos_fallidos" integer DEFAULT 0 NOT NULL,
	"bloqueado_hasta" timestamp with time zone,
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	"actualizado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "usuarios_admin_correo_unique" UNIQUE("correo")
);
--> statement-breakpoint
CREATE TABLE "variantes_producto" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"producto_id" uuid NOT NULL,
	"etiqueta" varchar(80) NOT NULL,
	"precio_usd" numeric(10, 2) NOT NULL,
	"disponible" boolean DEFAULT true NOT NULL,
	"orden_visual" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "chk_variante_precio_positivo" CHECK ("variantes_producto"."precio_usd" >= 0)
);
--> statement-breakpoint
ALTER TABLE "elementos_seccion" ADD CONSTRAINT "elementos_seccion_seccion_id_secciones_sitio_id_fk" FOREIGN KEY ("seccion_id") REFERENCES "public"."secciones_sitio"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "imagenes_producto" ADD CONSTRAINT "imagenes_producto_producto_id_productos_id_fk" FOREIGN KEY ("producto_id") REFERENCES "public"."productos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "producto_necesidades" ADD CONSTRAINT "producto_necesidades_producto_id_productos_id_fk" FOREIGN KEY ("producto_id") REFERENCES "public"."productos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "producto_necesidades" ADD CONSTRAINT "producto_necesidades_necesidad_id_necesidades_piel_id_fk" FOREIGN KEY ("necesidad_id") REFERENCES "public"."necesidades_piel"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "productos" ADD CONSTRAINT "productos_categoria_id_categorias_id_fk" FOREIGN KEY ("categoria_id") REFERENCES "public"."categorias"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "productos" ADD CONSTRAINT "productos_linea_id_lineas_producto_id_fk" FOREIGN KEY ("linea_id") REFERENCES "public"."lineas_producto"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "registros_auditoria" ADD CONSTRAINT "registros_auditoria_usuario_id_usuarios_admin_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios_admin"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sesiones_admin" ADD CONSTRAINT "sesiones_admin_usuario_id_usuarios_admin_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."usuarios_admin"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variantes_producto" ADD CONSTRAINT "variantes_producto_producto_id_productos_id_fk" FOREIGN KEY ("producto_id") REFERENCES "public"."productos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_categorias_orden" ON "categorias" USING btree ("orden_visual");--> statement-breakpoint
CREATE INDEX "idx_configuraciones_grupo" ON "configuraciones_sitio" USING btree ("grupo");--> statement-breakpoint
CREATE INDEX "idx_elementos_seccion_orden" ON "elementos_seccion" USING btree ("seccion_id","activo","orden_visual");--> statement-breakpoint
CREATE INDEX "idx_imagenes_producto_orden" ON "imagenes_producto" USING btree ("producto_id","orden_visual");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_imagen_principal_producto" ON "imagenes_producto" USING btree ("producto_id") WHERE "imagenes_producto"."es_principal" = true;--> statement-breakpoint
CREATE INDEX "idx_lineas_orden" ON "lineas_producto" USING btree ("orden_visual");--> statement-breakpoint
CREATE INDEX "idx_necesidades_orden" ON "necesidades_piel" USING btree ("orden_visual");--> statement-breakpoint
CREATE INDEX "idx_productos_categoria" ON "productos" USING btree ("categoria_id");--> statement-breakpoint
CREATE INDEX "idx_productos_linea" ON "productos" USING btree ("linea_id");--> statement-breakpoint
CREATE INDEX "idx_productos_activos_destacados" ON "productos" USING btree ("activo","es_destacado","orden_visual");--> statement-breakpoint
CREATE INDEX "idx_auditoria_entidad" ON "registros_auditoria" USING btree ("tipo_entidad","entidad_id");--> statement-breakpoint
CREATE INDEX "idx_auditoria_fecha" ON "registros_auditoria" USING btree ("creado_en");--> statement-breakpoint
CREATE INDEX "idx_secciones_habilitadas_orden" ON "secciones_sitio" USING btree ("habilitada","orden_visual");--> statement-breakpoint
CREATE INDEX "idx_sesiones_admin_usuario" ON "sesiones_admin" USING btree ("usuario_id");--> statement-breakpoint
CREATE INDEX "idx_sesiones_admin_expira" ON "sesiones_admin" USING btree ("expira_en");--> statement-breakpoint
CREATE INDEX "idx_variantes_producto_orden" ON "variantes_producto" USING btree ("producto_id","orden_visual");