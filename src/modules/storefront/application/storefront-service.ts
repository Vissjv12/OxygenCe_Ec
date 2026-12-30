import { canalWhatsApp } from "@/core/contact/whatsapp-channel";
import { esUrlExternaSegura, validarDestinoRedireccion } from "@/core/security/safe-url";
import { repositorioCatalogo } from "@/modules/catalog/infrastructure/drizzle-catalog-repository";
import type { FiltroCatalogoPublico, ResumenProducto } from "@/modules/catalog/domain/repositories";
import type { ProductoDetalleCompleto, TaxonomiasCatalogo } from "@/modules/catalog/domain/entities";
import { listarSeccionesConElementos } from "@/modules/sections/application/sections-service";
import type { ElementoSeccion, SeccionConElementos } from "@/modules/sections/domain/entities";
import { obtenerConfiguracionGlobal } from "@/modules/settings/application/settings-service";
import type { ConfiguracionGlobalCompleta } from "@/modules/settings/domain/entities";

export interface DatosBaseStorefront {
  config: ConfiguracionGlobalCompleta;
  secciones: SeccionConElementos[];
  seccionesActivasPorClave: Record<string, boolean>;
  taxonomias: TaxonomiasCatalogo;
}

export async function obtenerDatosBaseStorefront(): Promise<DatosBaseStorefront> {
  const [config, secciones, taxonomias] = await Promise.all([
    obtenerConfiguracionGlobal(),
    listarSeccionesConElementos(),
    repositorioCatalogo.obtenerTaxonomias(),
  ]);

  const seccionesActivasPorClave: Record<string, boolean> = {};
  for (const s of secciones) {
    seccionesActivasPorClave[s.clave] = s.habilitada;
  }

  return {
    config,
    secciones,
    seccionesActivasPorClave,
    taxonomias,
  };
}

export async function obtenerProductosPortada(): Promise<ResumenProducto[]> {
  const destacados = await repositorioCatalogo.listarPublicos({
    soloDestacados: true,
    limite: 8,
  });

  if (destacados.length >= 4) {
    return destacados;
  }

  return repositorioCatalogo.listarPublicos({
    orden: "destacados",
    limite: 8,
  });
}

export async function obtenerProductosCatalogoPublico(
  filtro: FiltroCatalogoPublico
): Promise<ResumenProducto[]> {
  return repositorioCatalogo.listarPublicos(filtro);
}

export async function obtenerCatalogoPublicoPaginado(filtro: FiltroCatalogoPublico): Promise<{
  productos: ResumenProducto[];
  total: number;
  pagina: number;
  totalPaginas: number;
  limite: number;
}> {
  const limite = Math.min(Math.max(filtro.limite ?? 32, 1), 64);
  const paginaSolicitada = Math.max(filtro.pagina ?? 1, 1);
  const total = await repositorioCatalogo.contarPublicos(filtro);
  const totalPaginas = Math.max(1, Math.ceil(total / limite));
  const pagina = Math.min(paginaSolicitada, totalPaginas);

  const productos =
    total > 0 ? await repositorioCatalogo.listarPublicos({ ...filtro, pagina, limite }) : [];

  return {
    productos,
    total,
    pagina,
    totalPaginas,
    limite,
  };
}

export async function obtenerProductoPublicoPorSlug(slug: string): Promise<{
  producto: ProductoDetalleCompleto | null;
  relacionados: ResumenProducto[];
}> {
  const producto = await repositorioCatalogo.obtenerDetallePorSlug(slug);
  if (!producto || !producto.activo) {
    return { producto: null, relacionados: [] };
  }

  const todos = await repositorioCatalogo.listarPublicos({
    orden: "destacados",
    limite: 8,
  });

  const relacionados = todos.filter((p) => p.id !== producto.id).slice(0, 4);
  return { producto, relacionados };
}

/**
 * Construye de forma segura el destino de un elemento configurable de sección
 * (ej. botones de Hero o Tratamientos -> Oxygen Ecuador).
 */
export function resolverEnlaceElemento(
  elemento: ElementoSeccion,
  numeroWhatsApp: string
): { href: string; externo: boolean } {
  const destino = (elemento.urlDestino ?? "").trim();

  if (elemento.tipoRedireccion === "whatsapp") {
    const mensaje =
      destino || `Hola, quisiera más información sobre ${elemento.titulo} en OxygenCeuticals Ecuador.`;
    try {
      return {
        href: canalWhatsApp.construirEnlaceDirecto(numeroWhatsApp, mensaje),
        externo: true,
      };
    } catch {
      return { href: "/productos", externo: false };
    }
  }

  if (elemento.tipoRedireccion === "url_externa" && esUrlExternaSegura(destino)) {
    return { href: destino, externo: true };
  }

  if (
    elemento.tipoRedireccion === "ruta_interna" &&
    validarDestinoRedireccion("ruta_interna", destino)
  ) {
    return { href: destino, externo: false };
  }

  return { href: "/productos", externo: false };
}

export function construirEnlaceWhatsAppSeguro(numero: string, mensaje: string): string {
  try {
    return canalWhatsApp.construirEnlaceDirecto(numero, mensaje);
  } catch {
    return "#";
  }
}
