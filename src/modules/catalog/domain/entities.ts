export type EstadoStockProducto = "disponible" | "pocas_unidades" | "agotado";

export interface CategoriaItem {
  id: string;
  slug: string;
  nombre: string;
}

export interface LineaItem {
  id: string;
  slug: string;
  nombre: string;
}

export interface NecesidadPielItem {
  id: string;
  slug: string;
  nombre: string;
  imagenUrl?: string | null;
}

export interface TaxonomiasCatalogo {
  categorias: CategoriaItem[];
  lineas: LineaItem[];
  necesidades: NecesidadPielItem[];
}

export interface ImagenProductoItem {
  id?: string;
  url: string;
  publicIdNube?: string | null;
  textoAlternativo?: string | null;
  ordenVisual: number;
  esPrincipal: boolean;
}

export interface VarianteProductoItem {
  id?: string;
  etiqueta: string;
  precioUsd: string;
  disponible: boolean;
  ordenVisual: number;
}

export interface ProductoAdminListado {
  id: string;
  slug: string;
  sku: string | null;
  nombre: string;
  precioBaseUsd: string;
  precioOfertaUsd: string | null;
  mostrarPrecio: boolean;
  estadoStock: EstadoStockProducto;
  esDestacado: boolean;
  esOferta: boolean;
  activo: boolean;
  categoriaId: string;
  categoriaNombre: string;
  lineaId: string | null;
  lineaNombre: string | null;
  imagenPrincipalUrl: string | null;
  totalImagenes: number;
  totalVariantes: number;
  actualizadoEn: Date;
}

export interface ProductoDetalleCompleto {
  id: string;
  slug: string;
  sku: string | null;
  nombre: string;
  resumenCorto: string | null;
  detalles: string | null;
  beneficios: string | null;
  modoUso: string | null;
  ingredientesClave: string | null;
  ingredientesCompletos: string | null;
  precioBaseUsd: string;
  precioOfertaUsd: string | null;
  mostrarPrecio: boolean;
  estadoStock: EstadoStockProducto;
  esDestacado: boolean;
  esOferta: boolean;
  activo: boolean;
  categoriaId: string;
  categoriaNombre: string;
  lineaId: string | null;
  lineaNombre: string | null;
  imagenes: ImagenProductoItem[];
  imagenesDetalle: string[];
  variantes: VarianteProductoItem[];
  necesidadIds: string[];
  necesidadNombres: string[];
}

export interface DatosGuardarProducto {
  id?: string;
  sku?: string | null;
  nombre: string;
  resumenCorto?: string | null;
  detalles?: string | null;
  beneficios?: string | null;
  modoUso?: string | null;
  ingredientesClave?: string | null;
  ingredientesCompletos?: string | null;
  precioBaseUsd: string;
  precioOfertaUsd?: string | null;
  mostrarPrecio: boolean;
  estadoStock: EstadoStockProducto;
  esDestacado: boolean;
  esOferta: boolean;
  activo: boolean;
  categoriaId: string;
  lineaId?: string | null;
  imagenes: ImagenProductoItem[];
  variantes: VarianteProductoItem[];
  necesidadIds: string[];
}
