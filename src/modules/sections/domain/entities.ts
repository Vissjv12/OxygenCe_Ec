import type { ImagenElementoJson } from "@/core/db/schema";

export type UbicacionSeccion = "inicio" | "menu" | "ambos";
export type TipoRedireccion = "whatsapp" | "url_externa" | "ruta_interna";

export interface ElementoSeccion {
  id: string;
  seccionId: string;
  slug: string | null;
  titulo: string;
  subtitulo: string | null;
  descripcion: string | null;
  imagenesJson: ImagenElementoJson[];
  textoBoton: string | null;
  tipoRedireccion: TipoRedireccion;
  urlDestino: string | null;
  datosExtra: Record<string, unknown>;
  ordenVisual: number;
  activo: boolean;
}

export interface SeccionSitio {
  id: string;
  clave: string;
  tipoModulo: string;
  titulo: string;
  subtitulo: string | null;
  ubicacion: UbicacionSeccion;
  habilitada: boolean;
  ordenVisual: number;
  configuracionJson: Record<string, unknown>;
}

export interface SeccionConElementos extends SeccionSitio {
  elementos: ElementoSeccion[];
}
