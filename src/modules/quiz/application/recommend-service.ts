import { asc, desc, eq, inArray } from "drizzle-orm";
import { obtenerDb } from "@/core/db";
import {
  categorias,
  eventosAnalitica,
  imagenesProducto,
  lineasProducto,
  necesidadesPiel,
  productoNecesidades,
  productos,
  variantesProducto,
} from "@/core/db/schema";
import {
  OPCIONES_PREOCUPACION,
  OPCIONES_SENSIBILIDAD,
  type RespuestasQuiz,
} from "../domain/quiz-config";

export interface ProductoRecomendadoQuiz {
  id: string;
  slug: string;
  nombre: string;
  resumenCorto: string | null;
  detalles: string | null;
  categoriaNombre: string;
  lineaNombre: string | null;
  precioUsd: string;
  mostrarPrecio: boolean;
  imagenUrl: string | null;
  razonRecomendacion: string;
}

/**
 * Motor de recomendación real conectado a Neon PostgreSQL.
 * 1) Excluye productos que contengan ingredientes marcados como sensibilidad.
 * 2) Puntúa por coincidencia de necesidades de piel, edad y clima ecuatoriano.
 * 3) Prioriza variedad de rutina (hasta 6 productos complementarios).
 */
export async function recomendarProductosDesdeQuiz(
  respuestas: RespuestasQuiz
): Promise<ProductoRecomendadoQuiz[]> {
  const db = obtenerDb();

  const filas = await db
    .select({
      id: productos.id,
      slug: productos.slug,
      nombre: productos.nombre,
      resumenCorto: productos.resumenCorto,
      detalles: productos.detalles,
      ingredientesClave: productos.ingredientesClave,
      ingredientesCompletos: productos.ingredientesCompletos,
      precioBaseUsd: productos.precioBaseUsd,
      precioOfertaUsd: productos.precioOfertaUsd,
      mostrarPrecio: productos.mostrarPrecio,
      esDestacado: productos.esDestacado,
      estadoStock: productos.estadoStock,
      categoriaSlug: categorias.slug,
      categoriaNombre: categorias.nombre,
      lineaSlug: lineasProducto.slug,
      lineaNombre: lineasProducto.nombre,
    })
    .from(productos)
    .innerJoin(categorias, eq(productos.categoriaId, categorias.id))
    .leftJoin(lineasProducto, eq(productos.lineaId, lineasProducto.id))
    .where(eq(productos.activo, true))
    .orderBy(desc(productos.esDestacado), asc(productos.ordenVisual));

  if (filas.length === 0) return [];

  const ids = filas.map((f) => f.id);
  const [imgs, necs, vars] = await Promise.all([
    db
      .select({
        productoId: imagenesProducto.productoId,
        url: imagenesProducto.url,
        esPrincipal: imagenesProducto.esPrincipal,
        ordenVisual: imagenesProducto.ordenVisual,
      })
      .from(imagenesProducto)
      .where(inArray(imagenesProducto.productoId, ids))
      .orderBy(desc(imagenesProducto.esPrincipal), asc(imagenesProducto.ordenVisual)),
    db
      .select({
        productoId: productoNecesidades.productoId,
        slug: necesidadesPiel.slug,
        nombre: necesidadesPiel.nombre,
      })
      .from(productoNecesidades)
      .innerJoin(necesidadesPiel, eq(productoNecesidades.necesidadId, necesidadesPiel.id))
      .where(inArray(productoNecesidades.productoId, ids)),
    db
      .select({
        productoId: variantesProducto.productoId,
        precioUsd: variantesProducto.precioUsd,
      })
      .from(variantesProducto)
      .where(inArray(variantesProducto.productoId, ids))
      .orderBy(asc(variantesProducto.ordenVisual)),
  ]);

  const fotoPrincipalPorProd = new Map<string, string>();
  for (const img of imgs) {
    if (!fotoPrincipalPorProd.has(img.productoId)) {
      fotoPrincipalPorProd.set(img.productoId, img.url);
    }
  }

  const necesidadesPorProd = new Map<string, { slug: string; nombre: string }[]>();
  for (const n of necs) {
    const arr = necesidadesPorProd.get(n.productoId) ?? [];
    arr.push({ slug: n.slug, nombre: n.nombre });
    necesidadesPorProd.set(n.productoId, arr);
  }

  const precioMinPorProd = new Map<string, string>();
  for (const v of vars) {
    const previo = precioMinPorProd.get(v.productoId);
    if (!previo || Number(v.precioUsd) < Number(previo)) {
      precioMinPorProd.set(v.productoId, v.precioUsd);
    }
  }

  // Palabras de exclusión por sensibilidad a ingredientes
  const palabrasExcluidas = respuestas.sensibilidades.includes("ninguno")
    ? []
    : respuestas.sensibilidades.flatMap(
        (s) => OPCIONES_SENSIBILIDAD.find((o) => o.valor === s)?.palabrasExclusion ?? []
      );

  // Slugs de necesidades buscadas por el usuario
  const slugsBuscados = new Set<string>(
    respuestas.preocupaciones.flatMap(
      (p) => OPCIONES_PREOCUPACION.find((o) => o.valor === p)?.necesidadesSlugs ?? []
    )
  );

  const candidatos = filas
    .filter((p) => {
      if (p.estadoStock === "agotado") return false;
      if (palabrasExcluidas.length === 0) return true;
      const textoIngredientes = `${p.ingredientesClave ?? ""} ${p.ingredientesCompletos ?? ""}`.toLowerCase();
      return !palabrasExcluidas.some((palabra) => textoIngredientes.includes(palabra));
    })
    .map((p) => {
      let puntaje = p.esDestacado ? 1 : 0;
      const razones: string[] = [];
      const necsProd = necesidadesPorProd.get(p.id) ?? [];

      // 1. Coincidencia por necesidad de piel (peso más fuerte)
      for (const np of necsProd) {
        if (slugsBuscados.has(np.slug)) {
          puntaje += 5;
          razones.push(np.nombre.toLowerCase());
        }
      }

      // 2. Ajuste por edad
      if (respuestas.edad === "cuarenta" || respuestas.edad === "cincuenta_mas") {
        if (
          necsProd.some((n) => n.slug === "lineas-de-expresion" || n.slug === "barrera-debilitada") ||
          p.lineaSlug === "regenon" ||
          p.lineaSlug === "caviar"
        ) {
          puntaje += 3;
          razones.push("cuidado anti-edad");
        }
      } else if (respuestas.edad === "joven") {
        if (p.categoriaSlug === "limpiadores" || p.lineaSlug === "purifying" || p.categoriaSlug === "proteccion-solar") {
          puntaje += 2;
        }
      }

      // 3. Ajuste por clima ecuatoriano
      if (respuestas.clima === "altura_seco") {
        if (
          p.lineaSlug === "skin-barrier" ||
          p.categoriaSlug === "serums-y-ampollas" ||
          p.categoriaSlug === "cremas" ||
          p.categoriaSlug === "proteccion-solar"
        ) {
          puntaje += 2.5;
          razones.push("hidratación y protección para clima seco/altura");
        }
      } else if (respuestas.clima === "humedo") {
        if (
          p.categoriaSlug === "limpiadores" ||
          p.categoriaSlug === "exfoliantes" ||
          p.categoriaSlug === "serums-y-ampollas" ||
          p.categoriaSlug === "proteccion-solar"
        ) {
          puntaje += 2.5;
          razones.push("textura ligera ideal para clima húmedo");
        }
      } else if (respuestas.clima === "ciudad") {
        if (
          p.categoriaSlug === "limpiadores" ||
          p.categoriaSlug === "proteccion-solar" ||
          p.lineaSlug === "post-care" ||
          p.lineaSlug === "regenon"
        ) {
          puntaje += 2.5;
          razones.push("defensa frente a contaminación urbana");
        }
      } else if (respuestas.clima === "viajero") {
        if (p.categoriaSlug === "mascarillas" || p.categoriaSlug === "kits" || p.lineaSlug === "post-care") {
          puntaje += 2.5;
          razones.push("recuperación rápida en viajes");
        }
      }

      const razonesUnicas = Array.from(new Set(razones)).slice(0, 2);
      return {
        producto: p,
        puntaje,
        razonRecomendacion:
          razonesUnicas.length > 0
            ? `Ideal para ${razonesUnicas.join(" y ")}.`
            : "Recomendado como paso complementario de tu rutina OxygenCeuticals.",
      };
    })
    .sort((a, b) => b.puntaje - a.puntaje);

  // Seleccionar hasta 6 productos promoviendo diversidad de pasos de rutina
  const elegidos: typeof candidatos = [];
  const conteoCategoria = new Map<string, number>();

  for (const cand of candidatos) {
    if (elegidos.length >= 6) break;
    const catCount = conteoCategoria.get(cand.producto.categoriaSlug) ?? 0;
    if (catCount < 2) {
      elegidos.push(cand);
      conteoCategoria.set(cand.producto.categoriaSlug, catCount + 1);
    }
  }

  // Rellenar si faltan hasta 6
  for (const cand of candidatos) {
    if (elegidos.length >= 6) break;
    if (!elegidos.some((e) => e.producto.id === cand.producto.id)) {
      elegidos.push(cand);
    }
  }

  // Registrar métrica anónima en eventos_analitica
  try {
    await db.insert(eventosAnalitica).values({
      tipo: "quiz_completado",
      referencia: respuestas.preocupaciones.join(",").slice(0, 160),
    });
  } catch {
    // Nunca interrumpe el resultado del usuario
  }

  return elegidos.map(({ producto: p, razonRecomendacion }) => ({
    id: p.id,
    slug: p.slug,
    nombre: p.nombre,
    resumenCorto: p.resumenCorto,
    detalles: p.detalles,
    categoriaNombre: p.categoriaNombre,
    lineaNombre: p.lineaNombre ?? null,
    precioUsd: p.precioOfertaUsd ?? precioMinPorProd.get(p.id) ?? p.precioBaseUsd,
    mostrarPrecio: p.mostrarPrecio,
    imagenUrl: fotoPrincipalPorProd.get(p.id) ?? null,
    razonRecomendacion,
  }));
}
