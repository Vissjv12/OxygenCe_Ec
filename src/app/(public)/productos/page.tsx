import type { Metadata } from "next";
import {
  obtenerDatosBaseStorefront,
  obtenerProductosCatalogoPublico,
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
  const ordenRaw = typeof sp.orden === "string" ? sp.orden : "destacados";
  const orden: OrdenPermitido = (
    ["destacados", "precio_asc", "precio_desc", "az", "za"].includes(ordenRaw)
      ? ordenRaw
      : "destacados"
  ) as OrdenPermitido;

  const [{ config, taxonomias }, productos] = await Promise.all([
    obtenerDatosBaseStorefront(),
    obtenerProductosCatalogoPublico({
      busqueda: q || undefined,
      categoriaSlug: categoria || undefined,
      lineaSlug: linea || undefined,
      necesidadSlug: necesidad || undefined,
      soloDestacados: destacados || undefined,
      soloOfertas: ofertas || undefined,
      orden,
    }),
  ]);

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

  return (
    <div>
      <SectionViewTracker seccion={tituloEncabezado} />
      {/* Banner superior sobrio igual a /collections/all-products */}
      <section className="border-b border-oxy-border bg-oxy-ice px-4 py-14 text-center sm:px-6">
        <div className="mx-auto max-w-3xl space-y-2">
          <h1 className="text-3xl font-bold text-oxy-title sm:text-5xl">{tituloEncabezado}</h1>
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
          totalResultados={productos.length}
        />

        {productos.length === 0 ? (
          <div className="py-20 text-center space-y-2">
            <p className="text-lg font-medium text-oxy-title">
              No encontramos productos con esos filtros
            </p>
            <p className="text-sm text-oxy-body">
              Intenta limpiar los filtros o escríbenos por WhatsApp para consultar disponibilidad.
            </p>
          </div>
        ) : (
          <ProductGalleryGrid productos={productos} whatsapp={config.whatsapp} columnas={4} />
        )}
      </section>
    </div>
  );
}
