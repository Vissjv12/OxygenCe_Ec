import type { TransaccionBD } from "@/core/db";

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
  precioBaseUsd: string;
  precioOfertaUsd: string | null;
  mostrarPrecio: boolean;
  estadoStock: string;
  esDestacado: boolean;
  esOferta: boolean;
  activo: boolean;
  imagenPrincipalUrl: string | null;
  imagenSecundariaUrl: string | null;
}

/**
 * ISP (Interface Segregation): contrato exclusivo de lectura para la web pública.
 */
export interface IRepositorioLecturaProducto {
  listarPublicos(filtro: FiltroCatalogoPublico): Promise<ResumenProducto[]>;
  obtenerPorSlug(slug: string): Promise<ResumenProducto | null>;
}

/**
 * ISP (Interface Segregation): contrato exclusivo de escritura para el Dashboard.
 */
export interface IRepositorioEscrituraProducto {
  desactivar(id: string, tx?: TransaccionBD): Promise<void>;
  eliminar(id: string, tx?: TransaccionBD): Promise<void>;
}
