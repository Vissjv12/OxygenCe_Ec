import { NextResponse } from "next/server";
import { z } from "zod";
import { obtenerContextoPeticion } from "@/core/security/client-ip";
import { esOrigenPermitido } from "@/core/security/origin-check";
import { LimitadorPeticiones } from "@/core/security/rate-limiter";
import { recomendarProductosDesdeQuiz } from "@/modules/quiz/application/recommend-service";

const limitadorQuiz = new LimitadorPeticiones(25, 10 * 60 * 1000);

const esquemaRespuestasQuiz = z.object({
  nombre: z.string().trim().min(1).max(80),
  edad: z.enum(["joven", "treinta", "cuarenta", "cincuenta_mas"]),
  preocupaciones: z
    .array(
      z.enum(["acne", "sequedad", "manchas", "arrugas", "sensibilidad", "post_procedimiento"])
    )
    .min(1)
    .max(6),
  clima: z.enum(["ciudad", "altura_seco", "humedo", "viajero"]),
  sensibilidades: z
    .array(z.enum(["lavanda", "rosa", "tea_tree", "aloe", "hamamelis", "citricos", "ninguno"]))
    .min(1)
    .max(7),
});

export async function POST(request: Request) {
  if (!esOrigenPermitido(request)) {
    return NextResponse.json({ error: "Origen de solicitud no permitido." }, { status: 403 });
  }

  const contexto = await obtenerContextoPeticion();
  const limite = limitadorQuiz.verificarYConsumir(`quiz:${contexto.direccionIp}`);
  if (!limite.permitido) {
    return NextResponse.json(
      { error: "Has realizado varias consultas seguidas. Intenta en unos minutos." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const validacion = esquemaRespuestasQuiz.safeParse(body);
    if (!validacion.success) {
      return NextResponse.json(
        { error: "Por favor completa todas las preguntas del cuestionario." },
        { status: 400 }
      );
    }

    const recomendados = await recomendarProductosDesdeQuiz(validacion.data);
    return NextResponse.json({ recomendados }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "No pudimos calcular tu rutina en este momento. Intenta nuevamente." },
      { status: 500 }
    );
  }
}
