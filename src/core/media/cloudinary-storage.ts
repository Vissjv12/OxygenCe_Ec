import { createHash } from "crypto";
import type { FirmaSubidaMedia, IMediaStorage } from "@/core/contracts";

const FORMATOS_PERMITIDOS = ["jpg", "jpeg", "png", "webp", "avif"];
const TAMANO_MAXIMO_BYTES = 5 * 1024 * 1024; // 5 MB (MITRE T1499 / CWE-434)
const CARPETAS_PERMITIDAS = new Set(["productos", "secciones", "tratamientos", "marca"]);

function obtenerCredencialesCloudinary() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim() ?? "";
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim() ?? "";
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() ?? "";

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary todavía no está configurado. Agrega CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY y CLOUDINARY_API_SECRET en .env.local."
    );
  }

  return { cloudName, apiKey, apiSecret };
}

function firmarParametrosCloudinary(
  parametros: Record<string, string | number>,
  apiSecret: string
): string {
  const cadena = Object.keys(parametros)
    .sort()
    .map((clave) => `${clave}=${parametros[clave]}`)
    .join("&");

  return createHash("sha1").update(`${cadena}${apiSecret}`).digest("hex");
}

/**
 * Adaptador Cloudinary que implementa IMediaStorage (DIP + MITRE T1505.003).
 * Restringe explícitamente formatos a imágenes estáticas (bloquea SVG y scripts).
 */
export class AlmacenamientoCloudinary implements IMediaStorage {
  async generarFirmaSubida(carpetaSolicitada: string): Promise<FirmaSubidaMedia> {
    const carpetaLimpia = carpetaSolicitada.trim().toLowerCase();
    if (!CARPETAS_PERMITIDAS.has(carpetaLimpia)) {
      throw new Error("Carpeta de destino no permitida.");
    }

    const { cloudName, apiKey, apiSecret } = obtenerCredencialesCloudinary();
    const timestamp = Math.floor(Date.now() / 1000);
    const carpeta = `oxygenceuticals-ec/${carpetaLimpia}`;
    const allowedFormats = FORMATOS_PERMITIDOS.join(",");

    const firma = firmarParametrosCloudinary(
      {
        allowed_formats: allowedFormats,
        folder: carpeta,
        timestamp,
      },
      apiSecret
    );

    return {
      timestamp,
      firma,
      apiKey,
      cloudName,
      carpeta,
      formatosPermitidos: FORMATOS_PERMITIDOS,
      tamanoMaximoBytes: TAMANO_MAXIMO_BYTES,
    };
  }

  async eliminarImagen(publicId: string): Promise<void> {
    if (!publicId.trim()) return;
    const { cloudName, apiKey, apiSecret } = obtenerCredencialesCloudinary();
    const timestamp = Math.floor(Date.now() / 1000);

    const firma = firmarParametrosCloudinary(
      {
        public_id: publicId,
        timestamp,
      },
      apiSecret
    );

    const cuerpo = new URLSearchParams({
      public_id: publicId,
      api_key: apiKey,
      timestamp: String(timestamp),
      signature: firma,
    });

    const respuesta = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: cuerpo.toString(),
      }
    );

    if (!respuesta.ok) {
      throw new Error("No se pudo eliminar la imagen anterior en Cloudinary.");
    }
  }
}

export const almacenamientoCloudinary = new AlmacenamientoCloudinary();
