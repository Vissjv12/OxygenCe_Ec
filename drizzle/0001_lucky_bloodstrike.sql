CREATE TABLE "eventos_analitica" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tipo" varchar(40) NOT NULL,
	"producto_id" uuid,
	"referencia" varchar(180),
	"creado_en" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_evento_analitica_tipo" CHECK ("eventos_analitica"."tipo" IN ('visita_producto', 'clic_whatsapp_producto', 'clic_whatsapp_general', 'busqueda'))
);
--> statement-breakpoint
ALTER TABLE "eventos_analitica" ADD CONSTRAINT "eventos_analitica_producto_id_productos_id_fk" FOREIGN KEY ("producto_id") REFERENCES "public"."productos"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_analitica_tipo_fecha" ON "eventos_analitica" USING btree ("tipo","creado_en");--> statement-breakpoint
CREATE INDEX "idx_analitica_producto" ON "eventos_analitica" USING btree ("producto_id");