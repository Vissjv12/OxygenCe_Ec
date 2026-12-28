import type { TransaccionBD } from "@/core/db";
import type {
  DatosGuardarProducto,
  ProductoAdminListado,
  ProductoDetalleCompleto,
  TaxonomiasCatalogo,
} from "./entities";

export interface FiltroCatalogoPublico {
  busqueda?: string;
  categoriaSlug?: string;
  lineaSlug?: string;
  necesidadSlug?: string;
  soloDestacados?: boolean;
  soloOfertas?: boolean;
  orden?: "destacados" | "precio_asc" | "precio_desc" | "az" | "za";
  pagina?: number;
  limite?: number;
}

export interface ResumenProducto {
  id: string;
  slug: string;
  nombre: string;
  resumenCorto: string | null;
  beneficios: string | null;
  precioBaseUsd: string;
  precioOfertaUsd: string | null;
  mostrarPrecio: boolean;
  estadoStock: string;
  esDestacado: boolean;
  esOferta: boolean;
  activo: boolean;
  categoriaNombre: string;
  lineaNombre: string | null;
  imagenPrincipalUrl: string | null;
  imagenSecundariaUrl: string | null;
  imagenesUrls: string[];
  variantes: { id: string; etiqueta: string; precioUsd: string; disponible: boolean }[];
}

/**
 * ISP (Interface Segregation): contrato exclusivo de lectura para la web pública.
 */
export interface IRepositorioLecturaProducto {
  obtenerTaxonomias(): Promise<TaxonomiasCatalogo>;
  listarPublicos(filtro: FiltroCatalogoPublico): Promise<ResumenProducto[]>;
  obtenerDetallePorSlug(slug: string): Promise<ProductoDetalleCompleto | null>;
}

export type BanderaProducto = "activo" | "esDestacado" | "esOferta";

/**
 * ISP (Interface Segregation): contrato exclusivo de administración para el Dashboard.
 */
export interface IRepositorioAdminCatalogo {
  listarParaAdmin(): Promise<ProductoAdminListado[]>;
  obtenerDetallePorId(id: string, tx?: TransaccionBD): Promise<ProductoDetalleCompleto | null>;
  guardarProducto(
    datos: DatosGuardarProducto,
    slugUnico: string,
    tx: TransaccionBD
  ): Promise<{ id: string; slug: string }>;
  generarSlugDisponible(
    slugBase: string,
    excluirProductoId?: string,
    tx?: TransaccionBD
  ): Promise<string>;
  alternarBandera(
    id: string,
    campo: BanderaProducto,
    valor: boolean,
    tx?: TransaccionBD
  ): Promise<void>;
  eliminar(id: string, tx: TransaccionBD): Promise<{ publicIdsNube: string[]; nombre: string } | null>;
}
