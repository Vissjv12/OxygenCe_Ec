import type { MetadataRoute } from "next";
import { eq } from "drizzle-orm";
import { obtenerDb } from "@/core/db";
import { productos } from "@/core/db/schema";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

  const entradas: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/productos`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/consulta-piel`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/nosotros`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/tratamientos`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/privacidad`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.5,
    },
  ];

  if (!process.env.DATABASE_URL) {
    return entradas;
  }

  try {
    const db = obtenerDb();
    const activos = await db
      .select({ slug: productos.slug, actualizadoEn: productos.actualizadoEn })
      .from(productos)
      .where(eq(productos.activo, true));

    for (const p of activos) {
      entradas.push({
        url: `${baseUrl}/productos/${p.slug}`,
        lastModified: p.actualizadoEn,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  } catch {
    // Devuelve rutas estáticas si la BD no está accesible en build
  }

  return entradas;
}
