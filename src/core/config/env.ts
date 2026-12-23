import { z } from "zod";

const esquemaEntornoServidor = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL es obligatoria"),
  SESSION_SECRET: z
    .string()
    .min(32, "SESSION_SECRET debe tener al menos 32 caracteres aleatorios"),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(""),
  CLOUDINARY_API_KEY: z.string().optional().default(""),
  CLOUDINARY_API_SECRET: z.string().optional().default(""),
  NEXT_PUBLIC_SITE_URL: z.string().url().optional().default("http://localhost:3000"),
});

export type EntornoServidor = z.infer<typeof esquemaEntornoServidor>;

let cacheEntorno: EntornoServidor | null = null;

/**
 * Valida variables de entorno sensibles solo en servidor (MITRE T1552.001).
 */
export function obtenerEntornoServidor(): EntornoServidor {
  if (cacheEntorno) return cacheEntorno;

  const resultado = esquemaEntornoServidor.safeParse(process.env);
  if (!resultado.success) {
    const errores = resultado.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join(" | ");
    throw new Error(`Configuración de entorno inválida: ${errores}`);
  }

  cacheEntorno = resultado.data;
  return cacheEntorno;
}
