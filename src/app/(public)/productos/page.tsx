import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, MessageCircle, Sparkles } from "lucide-react";
import {
  construirEnlaceWhatsAppSeguro,
  obtenerCatalogoPublicoPaginado,
  obtenerDatosBaseStorefront,
} from "@/modules/storefront/application/storefront-service";
import { CatalogFiltersBar } from "@/modules/storefront/presentation/CatalogFiltersBar";
import { ProductGalleryGrid } from "@/modules/storefront/presentation/ProductGalleryGrid";
import { SectionViewTracker } from "@/modules/storefront/presentation/SectionViewTracker";

export const metadata: Metadata = {
  title: "Catálogo de Productos",
  description:
    "Explora todos los productos dermocosméticos de OxygenCeuticals disponibles en Ecuador y consulta directamente por WhatsApp.",
};

export const dynamic = "force-dynamic";

type OrdenPermitido = "destacados" | "precio_asc" | "precio_desc" | "az" | "za";

const PRODUCTOS_POR_PAGINA = 32;

export default async function CatalogoPublicoPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const categoria = typeof sp.categoria === "string" ? sp.categoria : "";
  const linea = typeof sp.linea === "string" ? sp.linea : "";
  const necesidad = typeof sp.necesidad === "string" ? sp.necesidad : "";
  const destacados = sp.destacados === "1";
  const ofertas = sp.ofertas === "1";
  const paginaRaw = typeof sp.pagina === "string" ? Number(sp.pagina) : 1;
  const paginaSolicitada = Number.isInteger(paginaRaw) && paginaRaw >= 1 ? paginaRaw : 1;

  const ordenRaw = typeof sp.orden === "string" ? sp.orden : "destacados";
  const orden: OrdenPermitido = (
    ["destacados", "precio_asc", "precio_desc", "az", "za"].includes(ordenRaw)
      ? ordenRaw
      : "destacados"
  ) as OrdenPermitido;

  const [{ config, taxonomias }, paginado] = await Promise.all([
    obtenerDatosBaseStorefront(),
    obtenerCatalogoPublicoPaginado({
      busqueda: q || undefined,
      categoriaSlug: categoria || undefined,
      lineaSlug: linea || undefined,
      necesidadSlug: necesidad || undefined,
      soloDestacados: destacados || undefined,
      soloOfertas: ofertas || undefined,
      orden,
      pagina: paginaSolicitada,
      limite: PRODUCTOS_POR_PAGINA,
    }),
  ]);

  const { productos, total, pagina, totalPaginas } = paginado;

  const whatsappPromosHref = construirEnlaceWhatsAppSeguro(
    config.whatsapp.numero,
    "Hola, quisiera consultar sobre promociones, combos y disponibilidad de productos OxygenCeuticals en Ecuador."
  );

  const construirUrlPagina = (nuevaPagina: number): string => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (categoria) params.set("categoria", categoria);
    if (linea) params.set("linea", linea);
    if (necesidad) params.set("necesidad", necesidad);
    if (destacados) params.set("destacados", "1");
    if (ofertas) params.set("ofertas", "1");
    if (orden !== "destacados") params.set("orden", orden);
    if (nuevaPagina > 1) params.set("pagina", String(nuevaPagina));
    const qs = params.toString();
    return qs ? `/productos?${qs}` : "/productos";
  };

  const tituloEncabezado = (() => {
    if (destacados) return "Más Vendidos";
    if (ofertas) return "Ofertas";
    const cat = taxonomias.categorias.find((c) => c.slug === categoria);
    if (cat) return cat.nombre;
    const nec = taxonomias.necesidades.find((n) => n.slug === necesidad);
    if (nec) return nec.nombre;
    const lin = taxonomias.lineas.find((l) => l.slug === linea);
    if (lin) return `Línea ${lin.nombre}`;
    return "Todos los Productos";
  })();

  const inicioRango = total === 0 ? 0 : (pagina - 1) * PRODUCTOS_POR_PAGINA + 1;
  const finRango = Math.min(pagina * PRODUCTOS_POR_PAGINA, total);

  return (
    <div>
      <SectionViewTracker seccion={tituloEncabezado} />
      {/* Banner superior sobrio igual a /collections/all-products */}
      <section className="border-b border-oxy-border bg-oxy-ice px-4 py-14 text-center sm:px-6">
        <div className="mx-auto max-w-3xl space-y-2">
          <h1 className="font-serif text-3xl font-semibold text-oxy-title sm:text-5xl">
            {tituloEncabezado}
          </h1>
          <p className="text-sm text-oxy-body sm:text-base">
            Pasa el cursor sobre cualquier producto para ver su textura y haz clic para abrir la
            vista rápida o consultar directo por WhatsApp.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <CatalogFiltersBar
          taxonomias={taxonomias}
          valores={{ q, categoria, linea, necesidad, orden, destacados, ofertas }}
          totalResultados={total}
        />

        {productos.length === 0 ? (
          <div className="mx-auto my-12 max-w-xl rounded-2xl border border-oxy-border bg-oxy-ice/50 px-6 py-14 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-oxy-blue shadow-xs">
              <Sparkles className="h-6 w-6" />
            </div>
            <h2 className="font-serif text-2xl font-semibold text-oxy-title">
              {ofertas
                ? "Próximamente nuevas ofertas para Ecuador"
                : "No encontramos productos con esos filtros"}
            </h2>
            <p className="text-sm leading-relaxed text-oxy-body">
              {ofertas
                ? "Estamos preparando nuestras promociones y combos especiales. Mientras tanto, escríbenos por WhatsApp para conocer disponibilidad actual o explora nuestros más vendidos."
                : "Intenta limpiar los filtros de búsqueda o escríbenos por WhatsApp para ayudarte a encontrar el producto exacto para tu piel."}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href={ofertas ? "/productos?destacados=1" : "/productos"}
                className="rounded-[25px] bg-oxy-blue px-6 py-2.5 text-sm font-medium text-white transition hover:bg-oxy-blue-dark"
              >
                {ofertas ? "Ver Más Vendidos" : "Ver todo el catálogo"}
              </Link>
              <a
                href={whatsappPromosHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-[25px] border border-oxy-blue bg-white px-6 py-2.5 text-sm font-medium text-oxy-blue transition hover:bg-oxy-ice"
              >
                <MessageCircle className="h-4 w-4 text-whatsapp" />
                <span>Consultar por WhatsApp</span>
              </a>
            </div>
          </div>
        ) : (
          <>
            <ProductGalleryGrid productos={productos} whatsapp={config.whatsapp} columnas={4} />

            {/* Paginación accesible cuando existen varias páginas */}
            {totalPaginas > 1 && (
              <nav
                aria-label="Paginación del catálogo"
                className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-oxy-border pt-8 sm:flex-row"
              >
                <p className="text-xs text-oxy-body">
                  Mostrando <strong className="text-oxy-title">{inicioRango}–{finRango}</strong> de{" "}
                  <strong className="text-oxy-title">{total}</strong> productos (página {pagina} de{" "}
                  {totalPaginas})
                </p>

                <div className="flex items-center gap-1.5">
                  {pagina > 1 ? (
                    <Link
                      href={construirUrlPagina(pagina - 1)}
                      className="inline-flex items-center gap-1 rounded-full border border-oxy-border bg-white px-3.5 py-2 text-xs font-medium text-oxy-title transition hover:border-oxy-blue hover:text-oxy-blue"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>Anterior</span>
                    </Link>
                  ) : (
                    <span className="inline-flex cursor-not-allowed items-center gap-1 rounded-full border border-oxy-border/60 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-400">
                      <ChevronLeft className="h-4 w-4" />
                      <span>Anterior</span>
                    </span>
                  )}

                  {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((num) => (
                    <Link
                      key={num}
                      href={construirUrlPagina(num)}
                      aria-current={num === pagina ? "page" : undefined}
                      className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold transition ${
                        num === pagina
                          ? "bg-oxy-blue text-white shadow-xs"
                          : "border border-oxy-border bg-white text-oxy-title hover:border-oxy-blue hover:text-oxy-blue"
                      }`}
                    >
                      {num}
                    </Link>
                  ))}

                  {pagina < totalPaginas ? (
                    <Link
                      href={construirUrlPagina(pagina + 1)}
                      className="inline-flex items-center gap-1 rounded-full border border-oxy-border bg-white px-3.5 py-2 text-xs font-medium text-oxy-title transition hover:border-oxy-blue hover:text-oxy-blue"
                    >
                      <span>Siguiente</span>
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <span className="inline-flex cursor-not-allowed items-center gap-1 rounded-full border border-oxy-border/60 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-400">
                      <span>Siguiente</span>
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  )}
                </div>
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  );
}
