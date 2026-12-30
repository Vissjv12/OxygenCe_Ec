import { NextResponse } from "next/server";
import { z } from "zod";
import { obtenerDb } from "@/core/db";
import { eventosAnalitica } from "@/core/db/schema";
import { obtenerContextoPeticion } from "@/core/security/client-ip";
import { esOrigenPermitido } from "@/core/security/origin-check";
import { LimitadorPeticiones } from "@/core/security/rate-limiter";

const limitadorAnalitica = new LimitadorPeticiones(60, 60 * 1000); // 60 eventos/min por IP

const esquemaEvento = z.object({
  tipo: z.enum([
    "visita_producto",
    "clic_whatsapp_producto",
    "clic_whatsapp_general",
    "visita_seccion",
    "quiz_completado",
    "busqueda",
  ]),
  productoId: z.string().uuid().optional().nullable(),
  referencia: z.string().trim().max(160).optional().nullable(),
});

/**
 * Registra eventos anónimos (vistas de producto y clics hacia WhatsApp) para las
 * estadísticas reales del Dashboard sin almacenar cookies ni datos personales.
 */
export async function POST(request: Request) {
  if (!esOrigenPermitido(request)) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  try {
    const contexto = await obtenerContextoPeticion();
    const limite = limitadorAnalitica.verificarYConsumir(`analytics:${contexto.direccionIp}`);
    if (!limite.permitido) {
      return NextResponse.json({ ok: false }, { status: 429 });
    }

    const body = await request.json().catch(() => null);
    const validacion = esquemaEvento.safeParse(body);
    if (!validacion.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const db = obtenerDb();
    await db.insert(eventosAnalitica).values({
      tipo: validacion.data.tipo,
      productoId: validacion.data.productoId ?? null,
      referencia: validacion.data.referencia ?? null,
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
