import { NextResponse } from "next/server";
import { z } from "zod";
import { almacenamientoCloudinary } from "@/core/media/cloudinary-storage";
import { esOrigenPermitido } from "@/core/security/origin-check";
import { requerirSesionAdminApi } from "@/modules/auth/application/session-service";

const esquemaSolicitudFirma = z.object({
  carpeta: z.enum(["productos", "secciones", "tratamientos", "marca"]).default("productos"),
});

/**
 * Genera una firma criptográfica temporal de Cloudinary solo para el administrador autenticado.
 * Defensa en profundidad (MITRE T1505.003 / T1565.001 / CWE-352).
 */
export async function POST(request: Request) {
  if (!esOrigenPermitido(request)) {
    return NextResponse.json({ error: "Origen de solicitud no permitido." }, { status: 403 });
  }

  try {
    await requerirSesionAdminApi();
  } catch {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const validacion = esquemaSolicitudFirma.safeParse(body);
    if (!validacion.success) {
      return NextResponse.json({ error: "Carpeta de destino inválida." }, { status: 400 });
    }

    const firma = await almacenamientoCloudinary.generarFirmaSubida(validacion.data.carpeta);
    return NextResponse.json(firma, { status: 200 });
  } catch (error) {
    const mensaje =
      error instanceof Error
        ? error.message
        : "No se pudo preparar la subida de imágenes en este momento.";
    return NextResponse.json({ error: mensaje }, { status: 400 });
  }
}
