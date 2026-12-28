import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  obtenerDatosBaseStorefront,
  obtenerProductoPublicoPorSlug,
} from "@/modules/storefront/application/storefront-service";
import { ProductDetailClient } from "@/modules/storefront/presentation/ProductDetailClient";
import { ProductGalleryGrid } from "@/modules/storefront/presentation/ProductGalleryGrid";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { producto } = await obtenerProductoPublicoPorSlug(slug);
  if (!producto) {
    return { title: "Producto no encontrado" };
  }

  return {
    title: producto.nombre,
    description:
      producto.resumenCorto ??
      `${producto.nombre} de OxygenCeuticals disponible en Ecuador. Consulta directamente por WhatsApp.`,
    openGraph: {
      title: `${producto.nombre} | OxygenCeuticals Ecuador`,
      description: producto.resumenCorto ?? undefined,
      images: producto.imagenes[0]?.url ? [{ url: producto.imagenes[0].url }] : undefined,
    },
  };
}

export default async function ProductoDetallePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ config }, { producto, relacionados }] = await Promise.all([
    obtenerDatosBaseStorefront(),
    obtenerProductoPublicoPorSlug(slug),
  ]);

  if (!producto) {
    notFound();
  }

  return (
    <div>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Miga de pan limpia */}
        <nav className="mb-8 flex flex-wrap items-center gap-2 text-xs text-oxy-body">
          <Link href="/" className="hover:text-oxy-blue">
            Inicio
          </Link>
          <span>/</span>
          <Link href="/productos" className="hover:text-oxy-blue">
            Productos
          </Link>
          <span>/</span>
          <span className="text-oxy-title font-medium">{producto.nombre}</span>
        </nav>

        <ProductDetailClient producto={producto} whatsapp={config.whatsapp} />
      </section>

      {/* Franja de identidad de marca fiel al PDP original */}
      <section className="mt-10 bg-oxy-ice px-4 py-10 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-oxy-blue">
          Post Care Solution · OxygenCeuticals · Breathe Life Into Your Skin
        </p>
      </section>

      {/* Otros productos recomendados */}
      {relacionados.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <h2 className="mb-8 text-2xl font-bold uppercase tracking-wide text-oxy-title">
            También te puede interesar
          </h2>
          <ProductGalleryGrid productos={relacionados} whatsapp={config.whatsapp} columnas={4} />
        </section>
      )}
    </div>
  );
}
