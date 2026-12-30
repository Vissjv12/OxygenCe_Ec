import { config } from "dotenv";
config({ path: ".env.local" });
config();

import { createHash } from "crypto";
import { readFile, stat } from "fs/promises";
import path from "path";
import { eq } from "drizzle-orm";
import { cerrarPoolDb, ejecutarTransaccionAcid, obtenerDb } from "../src/core/db";
import { imagenesProducto, productos } from "../src/core/db/schema";

const MAX_BYTES_CLOUDINARY_FREE = 9.8 * 1024 * 1024; // Margen seguro bajo el límite de 10 MB por imagen en plan gratuito
const CONCURRENCIA = 5;

function obtenerCredencialesCloudinary() {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME ?? "").trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY ?? "").trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET ?? "").trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Configura CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY y CLOUDINARY_API_SECRET en .env.local antes de migrar."
    );
  }
  return { cloudName, apiKey, apiSecret };
}

function firmarParametros(params: Record<string, string>, apiSecret: string): string {
  const cadena = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(`${cadena}${apiSecret}`).digest("hex");
}

function detectarMime(archivo: string): string {
  const lower = archivo.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".gif")) return "image/gif";
  return "image/jpeg";
}

async function subirArchivoACloudinary(
  rutaRelativaPublic: string,
  carpetaDestino: string,
  publicIdBase: string,
  creds: { cloudName: string; apiKey: string; apiSecret: string }
): Promise<{ url: string; publicId: string } | { omitidoPorTamano: true; mb: string }> {
  const rutaAbsoluta = path.join(process.cwd(), "public", rutaRelativaPublic.replace(/^\//, ""));
  const info = await stat(rutaAbsoluta);

  if (info.size > MAX_BYTES_CLOUDINARY_FREE) {
    return { omitidoPorTamano: true, mb: (info.size / (1024 * 1024)).toFixed(1) };
  }

  const buffer = await readFile(rutaAbsoluta);
  const mime = detectarMime(rutaAbsoluta);
  const timestamp = String(Math.floor(Date.now() / 1000));
  const paramsFirma: Record<string, string> = {
    folder: carpetaDestino,
    overwrite: "true",
    public_id: publicIdBase,
    timestamp,
  };
  const signature = firmarParametros(paramsFirma, creds.apiSecret);

  const form = new FormData();
  form.append("file", new Blob([buffer], { type: mime }), path.basename(rutaAbsoluta));
  form.append("api_key", creds.apiKey);
  form.append("timestamp", timestamp);
  form.append("folder", carpetaDestino);
  form.append("public_id", publicIdBase);
  form.append("overwrite", "true");
  form.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${creds.cloudName}/image/upload`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    const detalle = await res.text().catch(() => "");
    throw new Error(
      `Cloudinary HTTP ${res.status} al subir ${rutaRelativaPublic}: ${detalle.slice(0, 200)}`
    );
  }

  const data = (await res.json()) as { secure_url: string; public_id: string };
  const urlOptimizada = data.secure_url.replace("/upload/", "/upload/f_auto,q_auto/");
  return { url: urlOptimizada, publicId: data.public_id };
}

async function ejecutarConConcurrencia<T>(
  items: T[],
  limite: number,
  tarea: (item: T, indice: number) => Promise<void>
): Promise<void> {
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limite, items.length) }, async () => {
    while (cursor < items.length) {
      const idx = cursor;
      cursor += 1;
      await tarea(items[idx]!, idx);
    }
  });
  await Promise.all(workers);
}

async function main() {
  const soloGaleria = process.argv.includes("--solo-galeria");
  const creds = obtenerCredencialesCloudinary();
  const db = obtenerDb();

  console.log("\nIniciando migración paralela (/productos/...) → Cloudinary CDN...");
  if (soloGaleria) {
    console.log("Modo --solo-galeria activo: solo se subirán fotos de galería.");
  }

  const todosProductos = await db
    .select({
      id: productos.id,
      slug: productos.slug,
      nombre: productos.nombre,
      metadatosExtra: productos.metadatosExtra,
    })
    .from(productos);

  let galeriaSubidas = 0;
  let detalleSubidas = 0;
  let omitidasPorTamano = 0;
  let yaEnNube = 0;
  let errores = 0;
  let completados = 0;

  await ejecutarConConcurrencia(todosProductos, CONCURRENCIA, async (prod) => {
    try {
      const imgs = await db
        .select()
        .from(imagenesProducto)
        .where(eq(imagenesProducto.productoId, prod.id));

      let cambiosProducto = false;

      // 1. Migrar galería principal (imagenes_producto)
      for (const img of imgs) {
        if (img.url.startsWith("https://")) {
          yaEnNube += 1;
          continue;
        }
        if (!img.url.startsWith("/productos/")) continue;

        const nombreSinExt = path.basename(img.url, path.extname(img.url));
        const res = await subirArchivoACloudinary(
          img.url,
          `oxygenceuticals-ec/productos/${prod.slug}`,
          `gal-${nombreSinExt}`,
          creds
        );

        if ("omitidoPorTamano" in res) {
          omitidasPorTamano += 1;
          console.warn(`  [OMITIDO >9.8MB (${res.mb}MB)] ${img.url}`);
          continue;
        }

        await db
          .update(imagenesProducto)
          .set({ url: res.url, publicIdNube: res.publicId })
          .where(eq(imagenesProducto.id, img.id));
        galeriaSubidas += 1;
        cambiosProducto = true;
      }

      // 2. Migrar banners de detalle (productos.metadatos_extra.imagenesDetalle)
      if (!soloGaleria) {
        const meta = (prod.metadatosExtra ?? {}) as Record<string, unknown>;
        const listaDetalle = Array.isArray(meta.imagenesDetalle)
          ? meta.imagenesDetalle.filter((u): u is string => typeof u === "string")
          : [];

        if (listaDetalle.some((u) => u.startsWith("/productos/"))) {
          const nuevasUrlsDetalle: string[] = [];
          for (const urlDet of listaDetalle) {
            if (urlDet.startsWith("https://")) {
              nuevasUrlsDetalle.push(urlDet);
              yaEnNube += 1;
              continue;
            }
            if (!urlDet.startsWith("/productos/")) continue;

            const nombreSinExt = path.basename(urlDet, path.extname(urlDet));
            const res = await subirArchivoACloudinary(
              urlDet,
              `oxygenceuticals-ec/productos/${prod.slug}/detalle`,
              nombreSinExt,
              creds
            );

            if ("omitidoPorTamano" in res) {
              omitidasPorTamano += 1;
              continue;
            }

            nuevasUrlsDetalle.push(res.url);
            detalleSubidas += 1;
          }

          await ejecutarTransaccionAcid(async (tx) => {
            await tx
              .update(productos)
              .set({
                metadatosExtra: { ...meta, imagenesDetalle: nuevasUrlsDetalle },
                actualizadoEn: new Date(),
              })
              .where(eq(productos.id, prod.id));
          });
          cambiosProducto = true;
        }
      }

      completados += 1;
      if (cambiosProducto && (completados % 10 === 0 || completados === todosProductos.length)) {
        console.log(
          `  Progreso: ${completados}/${todosProductos.length} productos (galería: ${galeriaSubidas}, detalle: ${detalleSubidas}, omitidos >9.8MB: ${omitidasPorTamano})`
        );
      }
    } catch (err) {
      errores += 1;
      console.error(`  [ERROR] ${prod.nombre}:`, err instanceof Error ? err.message : err);
    }
  });

  console.log(
    `\nMigración completada → Galería subida: ${galeriaSubidas} | Detalle subido: ${detalleSubidas} | Ya en nube: ${yaEnNube} | Omitidos (>9.8MB): ${omitidasPorTamano} | Errores: ${errores}.`
  );
  if (errores > 0) {
    process.exitCode = 1;
  }
}

main()
  .catch((err) => {
    console.error("Error en migración a Cloudinary:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await cerrarPoolDb();
  });
