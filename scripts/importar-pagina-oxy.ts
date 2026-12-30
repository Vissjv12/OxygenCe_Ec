import { config } from "dotenv";
config({ path: ".env.local" });
config();

import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { and, eq, ne } from "drizzle-orm";
import { cerrarPoolDb, ejecutarTransaccionAcid, obtenerDb } from "../src/core/db";
import {
  categorias,
  imagenesProducto,
  lineasProducto,
  necesidadesPiel,
  productoNecesidades,
  productos,
  variantesProducto,
} from "../src/core/db/schema";
import { generarSlug } from "../src/core/utils/slug";

interface ShopifyAjaxVariant {
  id: number;
  title: string;
  price: number; // En centavos (ej. 4500 = $45.00)
  compare_at_price: number | null;
  available: boolean;
  sku: string | null;
}

interface ShopifyAjaxProduct {
  id: number;
  title: string;
  handle: string;
  description: string | null;
  type: string;
  tags: string[];
  price: number;
  compare_at_price: number | null;
  available: boolean;
  variants: ShopifyAjaxVariant[];
  images: string[];
}

interface SeccionesClinicas {
  resumenCorto: string;
  detalles: string;
  beneficios: string;
  modoUso: string;
  ingredientesClave: string;
  ingredientesCompletos: string;
  fuente: "html" | "fallback" | "vacio";
}

const BASE_URL = "https://us.oxygenceuticals.com";
const MAX_FOTOS_GALERIA = 15;
const MAX_FOTOS_DETALLE = 12;
const PAUSA_TIENDA_MS = 1250;
const PAUSA_CDN_MS = 90;

// Handles oficiales de /collections/best-sellers en us.oxygenceuticals.com
const HANDLES_BEST_SELLERS = new Set<string>([
  "pore-cleansing-face-mask",
  "moisture-aqua-face-serum",
  "ceutisome-pp-mask-6ea-1box",
  "cryogenic-activator-facial-moisturizer",
  "daily-botanicals-enzyme-peel-facial-wash",
  "acell-300-fluid-face-serum",
  "purifying-foaming-face-wash",
  "toning-gel-facial-moisturizer",
  "ha-gel-hyaluronic-acid-gel-night-skin-care",
  "nutrient-toner-facial-moisturizer",
  "ph-balancing-facial-toner",
  "ceutisome-ag-mask-6ea-1box",
  "facial-moisturizer-pp-cream",
  "face-vitamin-serum-12",
  "anti-aging-hydrating-face-cream",
  "age-defying-caviar-face-cream",
  "phyto-gel-skin-treatment",
  "b5-gel-anti-aging-face-serum",
  "ceutisome-bh-mask",
]);

function parsearArgumentos(): { pagina: number; limite: number; desde: number } {
  const args = process.argv.slice(2);
  let pagina = 1;
  let limite = 36;
  let desde = 1;

  for (const arg of args) {
    if (arg.startsWith("--pagina=")) {
      const n = Number(arg.split("=")[1]);
      if (Number.isInteger(n) && n >= 1) pagina = n;
    } else if (arg.startsWith("--limite=")) {
      const n = Number(arg.split("=")[1]);
      if (Number.isInteger(n) && n >= 1 && n <= 100) limite = n;
    } else if (arg.startsWith("--desde=")) {
      const n = Number(arg.split("=")[1]);
      if (Number.isInteger(n) && n >= 1) desde = n;
    }
  }

  return { pagina, limite, desde };
}

function esperar(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function limpiarHtmlATexto(html: string | null): string {
  if (!html) return "";
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h1|h2|h3|h4|tr)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&rsquo;|&lsquo;/gi, "'")
    .replace(/&ndash;|&mdash;/gi, "-")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extraerImagenesDetalleHtml(html: string | null): string[] {
  if (!html) return [];
  const regex = /<img[^>]+src="((?:https?:)?\/\/(?:cdn\.shopify\.com|us\.oxygenceuticals\.com\/cdn)[^"]+)"/gi;
  const vistas = new Set<string>();
  const urls: string[] = [];

  for (const m of html.matchAll(regex)) {
    const raw = m[1]?.trim();
    if (!raw) continue;
    const base = raw.split("?")[0] ?? raw;
    if (vistas.has(base)) continue;
    vistas.add(base);
    urls.push(raw);
    if (urls.length >= MAX_FOTOS_DETALLE) break;
  }

  return urls;
}

function extraerAcordeonesDesdeHtml(html: string): SeccionesClinicas {
  const regexAcordeon =
    /<details class="cc-accordion-item"[\s\S]*?<summary class="cc-accordion-item__title">([\s\S]*?)<\/summary>[\s\S]*?<div class="cc-accordion-item__content rte">([\s\S]*?)<\/div>\s*<\/div>\s*<\/details>/gi;

  let detalles = "";
  let beneficios = "";
  let modoUso = "";
  let ingredientesClave = "";
  let ingredientesCompletos = "";
  let encontroAlguno = false;

  for (const match of html.matchAll(regexAcordeon)) {
    const titulo = limpiarHtmlATexto(match[1] ?? "").toLowerCase();
    const contenido = limpiarHtmlATexto(match[2] ?? "");
    if (!contenido) continue;
    encontroAlguno = true;

    if (titulo.includes("detail") || titulo.includes("description")) {
      detalles = contenido.slice(0, 3500);
    } else if (titulo.includes("benefit")) {
      beneficios = contenido.slice(0, 3500);
    } else if (titulo.includes("how to use") || titulo.includes("direction")) {
      modoUso = contenido.slice(0, 3500);
    } else if (titulo.includes("more info") || titulo.includes("ingredient")) {
      const lineas = contenido
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);

      const clave: string[] = [];
      const inci: string[] = [];
      let bloque: "clave" | "inci" = "clave";

      for (const linea of lineas) {
        const lower = linea.toLowerCase();
        if (/^key ingredients\b/.test(lower) || /^active ingredients\b/.test(lower)) {
          bloque = "clave";
          const resto = linea.replace(/^(key|active)\s+ingredients\s*:?\s*/i, "").trim();
          if (resto) clave.push(resto);
          continue;
        }
        if (/^(full\s+)?ingredients\b/.test(lower) || /^inci\b/.test(lower)) {
          bloque = "inci";
          const resto = linea.replace(/^(full\s+)?(ingredients|inci)\s*:?\s*/i, "").trim();
          if (resto) inci.push(resto);
          continue;
        }
        if (bloque === "clave") clave.push(linea);
        else inci.push(linea);
      }

      if (clave.length > 0) {
        ingredientesClave = clave.join("\n").slice(0, 3500);
      }
      if (inci.length > 0) {
        ingredientesCompletos = inci.join("\n").slice(0, 5500);
      } else if (!ingredientesClave && contenido) {
        ingredientesCompletos = contenido.slice(0, 5500);
      }
    }
  }

  const primerParrafo =
    detalles
      .split("\n")
      .map((l) => l.trim())
      .find((l) => l.length > 20) ?? "";
  const resumenCorto = primerParrafo.replace(/^•\s*/, "").slice(0, 360);

  return {
    resumenCorto,
    detalles,
    beneficios,
    modoUso,
    ingredientesClave,
    ingredientesCompletos,
    fuente: encontroAlguno ? "html" : "vacio",
  };
}

function detectarCategoriaSlug(p: ShopifyAjaxProduct): string {
  const texto = `${p.type} ${p.title} ${p.tags.join(" ")}`.toLowerCase();
  if (/(device|tool|portable|brush|applicator|led|dome|machine|equipment|mist\s*gun|cryo|roller|gua\s*sha|spatula|bowl)/.test(texto)) {
    return "herramientas-y-accesorios";
  }
  if (/(kit|set|duo|trio|bundle|box\b.*kit|collection\s*set)\b/.test(texto)) return "kits";
  if (/(sunblock|sun cream|sunscreen|spf|uv\b|sun\s|bb\s*cream|cc\s*cream)/.test(texto)) {
    return "proteccion-solar";
  }
  if (/(peel|peeling|scrub|exfoliat|enzyme)/.test(texto)) return "exfoliantes";
  if (/(cleans|foam|wash|remover|pore mask)/.test(texto)) return "limpiadores";
  if (/(mask|sheet|modeling|body|patch|neck)/.test(texto)) return "mascarillas";
  if (/(serum|ampoule|essence|fluid|concentrate|booster|toner|activator|mist|gel)/.test(texto)) {
    return "serums-y-ampollas";
  }
  if (/(cream|lotion|balm|moisturizer|emulsion|eye)/.test(texto)) return "cremas";
  return "serums-y-ampollas";
}

function detectarLineaSlug(p: ShopifyAjaxProduct): string | null {
  const texto = `${p.title} ${p.tags.join(" ")} ${p.type}`.toLowerCase();
  if (/ceutisome/.test(texto)) return "ceutisome";
  if (/blue\s*aura/.test(texto)) return "blue-aura";
  if (/skin\s*barrier|barrier\s*ato|ato\s*cream/.test(texto)) return "skin-barrier";
  if (/regenon/.test(texto)) return "regenon";
  if (/caviar/.test(texto)) return "caviar";
  if (/ceuti-?shot|i\s*fill/.test(texto)) return "i-fill-ceuti-shot";
  if (/c'?rouse/.test(texto)) return "c-rouse";
  if (/purifying|acne|pore/.test(texto)) return "purifying";
  if (/vitamin|ferment|anti-?oxidant|glutathione|bright/.test(texto)) return "antioxidante";
  if (/professional|esthetician|clinic|oxyfacial|modeling|oxygen\s*formula/.test(texto)) {
    return "professional-line";
  }
  if (/post\s*care|post-?procedure|acell|pp\s*cream|pp\s*mask/.test(texto)) return "post-care";
  return null;
}

function detectarNecesidadesSlugs(
  p: ShopifyAjaxProduct,
  secciones: SeccionesClinicas
): string[] {
  const texto =
    `${p.title} ${p.tags.join(" ")} ${secciones.detalles} ${secciones.beneficios}`.toLowerCase();
  const encontradas = new Set<string>();

  if (/post-?procedure|post\s*care|laser|peel|recovery|pp\s*(cream|mask)/.test(texto)) {
    encontradas.add("post-procedimiento");
  }
  if (/dry|hydrat|moistur|aqua|hyaluronic|dehydrat/.test(texto)) {
    encontradas.add("piel-seca");
  }
  if (/sensitiv|calm|sooth|redness|gentle|ato|centella/.test(texto)) {
    encontradas.add("piel-sensible");
  }
  if (/barrier|ceramide|panthenol|acell/.test(texto)) {
    encontradas.add("barrera-debilitada");
  }
  if (/wrinkle|anti-?aging|fine\s*line|firm|lift|caviar|peptide|collagen|regenon|mature/.test(texto)) {
    encontradas.add("lineas-de-expresion");
  }
  if (/acne|blemish|oily|pore|purif|sebum|clarif/.test(texto)) {
    encontradas.add("piel-grasa-imperfecciones");
  }
  if (/bright|whitening|tone|pigment|spot|vit\s*c|vitamin\s*c|niacinamide|glutathione|ferment/.test(texto)) {
    encontradas.add("tono-desigual");
  }

  return Array.from(encontradas);
}

function normalizarUrlImagen(src: string, ancho = "1000"): string {
  const conProtocolo = src.startsWith("//") ? `https:${src}` : src;
  try {
    const url = new URL(conProtocolo);
    if (!url.pathname.toLowerCase().endsWith(".gif") && !url.searchParams.has("width")) {
      url.searchParams.set("width", ancho);
    }
    return url.toString();
  } catch {
    return conProtocolo;
  }
}

async function descargarImagenLocal(
  src: string,
  slugProducto: string,
  nombreBase: string
): Promise<string | null> {
  const urlDescarga = normalizarUrlImagen(src);
  const res = await fetch(urlDescarga);

  if (!res.ok) return null;

  const contentType = (res.headers.get("content-type") ?? "").toLowerCase();
  let ext = ".jpg";
  if (contentType.includes("png")) ext = ".png";
  else if (contentType.includes("webp")) ext = ".webp";
  else if (contentType.includes("gif")) ext = ".gif";

  const carpeta = path.join(process.cwd(), "public", "productos", slugProducto);
  await mkdir(carpeta, { recursive: true });

  const nombreArchivo = `${nombreBase}${ext}`;
  const rutaAbsoluta = path.join(carpeta, nombreArchivo);
  const buffer = Buffer.from(await res.arrayBuffer());
  await writeFile(rutaAbsoluta, buffer);

  return `/productos/${slugProducto}/${nombreArchivo}`;
}

async function obtenerHandlesDePagina(pagina: number): Promise<string[]> {
  const urlColeccion = `${BASE_URL}/collections/all-products?page=${pagina}`;
  const res = await fetch(urlColeccion);
  if (!res.ok) {
    throw new Error(`No se pudo leer la colección Página ${pagina} (HTTP ${res.status}).`);
  }
  const html = await res.text();
  const regex = /href="\/collections\/all-products\/products\/([a-z0-9-]+)(?:[?#"]|$)/gi;
  return [...new Set([...html.matchAll(regex)].map((m) => m[1]!).filter(Boolean))];
}

async function asegurarLineasExtra(): Promise<void> {
  const db = obtenerDb();
  await db
    .insert(lineasProducto)
    .values([
      {
        slug: "professional-line",
        nombre: "Línea Profesional",
        descripcion: "Fórmulas clínicas de cabina, tratamientos Oxyfacial y soluciones profesionales.",
        ordenVisual: 10,
        activo: true,
      },
      {
        slug: "antioxidante",
        nombre: "Línea Antioxidante",
        descripcion: "Concentrados iluminadores con vitamina C, fermentos y activos antioxidantes.",
        ordenVisual: 11,
        activo: true,
      },
    ])
    .onConflictDoNothing({ target: lineasProducto.slug });
}

async function main() {
  const { pagina, limite, desde } = parsearArgumentos();

  console.log(
    `\nLeyendo catálogo público Página ${pagina} desde ${BASE_URL}/collections/all-products?page=${pagina} ...`
  );
  const todosHandles = await obtenerHandlesDePagina(pagina);
  const indiceInicial = Math.max(0, desde - 1);
  const handles = todosHandles.slice(indiceInicial, indiceInicial + limite);

  if (handles.length === 0) {
    console.log(`La página ${pagina} (desde #${desde}) no contiene productos.`);
    return;
  }

  console.log(
    `Encontrados ${todosHandles.length} productos en Página ${pagina} (procesando ${handles.length} desde #${desde}). Preparando taxonomías en Neon...`
  );

  await asegurarLineasExtra();

  const db = obtenerDb();
  const [catsDb, lineasDb, necsDb] = await Promise.all([
    db.select().from(categorias),
    db.select().from(lineasProducto),
    db.select().from(necesidadesPiel),
  ]);

  const catPorSlug = new Map(catsDb.map((c) => [c.slug, c.id]));
  const lineaPorSlug = new Map(lineasDb.map((l) => [l.slug, l.id]));
  const necPorSlug = new Map(necsDb.map((n) => [n.slug, n.id]));
  const catFallback = catsDb[0]?.id;

  if (!catFallback) {
    throw new Error("No existen categorías en la BD. Ejecuta npm run db:seed primero.");
  }

  let creados = 0;
  let actualizados = 0;
  let omitidos = 0;
  let fotosGaleriaDescargadas = 0;
  let fotosDetalleDescargadas = 0;
  let detenidoPor429En: number | null = null;

  for (let idx = 0; idx < handles.length; idx += 1) {
    const handle = handles[idx]!;
    const numeroEnPagina = indiceInicial + idx + 1;
    await esperar(PAUSA_TIENDA_MS);

    const resJs = await fetch(`${BASE_URL}/products/${handle}.js`);
    if (!resJs.ok) {
      console.warn(
        `  [${numeroEnPagina}/${todosHandles.length}] Omitido (${handle}): HTTP ${resJs.status} al consultar .js`
      );
      omitidos += 1;
      if (resJs.status === 429) {
        detenidoPor429En = numeroEnPagina;
        console.warn(
          `  Límite de tasa del servidor remoto (HTTP 429). Reanuda luego con --pagina=${pagina} --desde=${numeroEnPagina}`
        );
        break;
      }
      continue;
    }

    const sp = (await resJs.json()) as ShopifyAjaxProduct;
    const slug = generarSlug(sp.title) || generarSlug(sp.handle) || `producto-${sp.id}`;

    // Leer página pública del producto para extraer acordeones clínicos 1:1
    await esperar(PAUSA_TIENDA_MS);
    let secciones: SeccionesClinicas = {
      resumenCorto: "",
      detalles: "",
      beneficios: "",
      modoUso: "",
      ingredientesClave: "",
      ingredientesCompletos: "",
      fuente: "vacio",
    };

    const resHtml = await fetch(`${BASE_URL}/products/${handle}`);
    if (resHtml.ok) {
      const htmlProd = await resHtml.text();
      secciones = extraerAcordeonesDesdeHtml(htmlProd);
    } else if (resHtml.status === 429) {
      console.warn(`  Aviso: HTTP 429 en ficha HTML de ${sp.title}; usando descripción base.`);
    }

    if (!secciones.detalles && sp.description) {
      const plano = limpiarHtmlATexto(sp.description);
      if (plano.length > 20) {
        secciones.detalles = plano.slice(0, 3500);
        secciones.resumenCorto = plano.split("\n")[0]?.slice(0, 360) ?? "";
        secciones.fuente = "fallback";
      }
    }

    // 1. Descargar TODAS las fotos de galería (hasta 15)
    const fotosLocales: { url: string; ordenVisual: number; esPrincipal: boolean }[] = [];
    const imagenesOrigen = (sp.images ?? []).slice(0, MAX_FOTOS_GALERIA);

    for (let fIdx = 0; fIdx < imagenesOrigen.length; fIdx += 1) {
      const rutaLocal = await descargarImagenLocal(
        imagenesOrigen[fIdx]!,
        slug,
        String(fIdx + 1).padStart(2, "0")
      );
      if (rutaLocal) {
        fotosLocales.push({
          url: rutaLocal,
          ordenVisual: fotosLocales.length,
          esPrincipal: fotosLocales.length === 0,
        });
        fotosGaleriaDescargadas += 1;
      }
      await esperar(PAUSA_CDN_MS);
    }

    // 2. Descargar banners/infografías/GIFs de detalle incrustados en body_html
    const urlsDetalle = extraerImagenesDetalleHtml(sp.description);
    const fotosDetalleLocales: string[] = [];
    for (let dIdx = 0; dIdx < urlsDetalle.length; dIdx += 1) {
      const rutaDetalle = await descargarImagenLocal(
        urlsDetalle[dIdx]!,
        slug,
        `detalle-${String(dIdx + 1).padStart(2, "0")}`
      );
      if (rutaDetalle) {
        fotosDetalleLocales.push(rutaDetalle);
        fotosDetalleDescargadas += 1;
      }
      await esperar(PAUSA_CDN_MS);
    }

    // 3. Variantes, SKU y precios (incluyendo ofertas compare_at_price)
    const variantesValidas = (sp.variants ?? [])
      .filter((v) => typeof v.price === "number" && v.price >= 0)
      .map((v, vIdx) => ({
        etiqueta:
          v.title && v.title.toLowerCase() !== "default title" ? v.title.slice(0, 80) : "Estándar",
        precioUsd: (v.price / 100).toFixed(2),
        compareAtUsd:
          typeof v.compare_at_price === "number" && v.compare_at_price > v.price
            ? (v.compare_at_price / 100).toFixed(2)
            : null,
        sku: v.sku?.trim() || null,
        disponible: Boolean(v.available),
        ordenVisual: vIdx,
      }));

    const disponibles = variantesValidas.filter((v) => v.disponible);
    const fuentePrecio = disponibles.length > 0 ? disponibles : variantesValidas;
    const varianteReferencia =
      fuentePrecio.length > 0
        ? fuentePrecio.reduce((min, cur) =>
            Number(cur.precioUsd) < Number(min.precioUsd) ? cur : min
          )
        : null;

    let precioBaseUsd = varianteReferencia
      ? varianteReferencia.precioUsd
      : (sp.price / 100).toFixed(2);
    let precioOfertaUsd: string | null = null;
    let esOferta = false;

    if (
      varianteReferencia?.compareAtUsd &&
      Number(varianteReferencia.compareAtUsd) > Number(varianteReferencia.precioUsd)
    ) {
      precioBaseUsd = varianteReferencia.compareAtUsd;
      precioOfertaUsd = varianteReferencia.precioUsd;
      esOferta = true;
    } else if (typeof sp.compare_at_price === "number" && sp.compare_at_price > sp.price) {
      precioBaseUsd = (sp.compare_at_price / 100).toFixed(2);
      precioOfertaUsd = (sp.price / 100).toFixed(2);
      esOferta = true;
    }

    const hayStock =
      variantesValidas.length === 0 ? Boolean(sp.available) : disponibles.length > 0;
    const estadoStock = hayStock ? "disponible" : "agotado";

    const categoriaId = catPorSlug.get(detectarCategoriaSlug(sp)) ?? catFallback;
    const lineaSlug = detectarLineaSlug(sp);
    const lineaId = lineaSlug ? (lineaPorSlug.get(lineaSlug) ?? null) : null;
    const necesidadIds = detectarNecesidadesSlugs(sp, secciones)
      .map((s) => necPorSlug.get(s))
      .filter((id): id is string => Boolean(id));

    const esDestacado = HANDLES_BEST_SELLERS.has(handle);
    const skusLista = variantesValidas
      .map((v) => v.sku)
      .filter((s): s is string => Boolean(s));
    const skuCandidato = skusLista[0]?.slice(0, 80) ?? null;

    const metadatosExtra: Record<string, unknown> = {
      shopifyHandle: handle,
      shopifyId: sp.id,
      tipoOriginal: sp.type || null,
      etiquetasOriginales: sp.tags ?? [],
      paginaOrigen: pagina,
      posicionPagina: numeroEnPagina,
      fuenteAcordeones: secciones.fuente,
      imagenesDetalle: fotosDetalleLocales,
      skus: skusLista,
      actualizadoSync: new Date().toISOString(),
    };

    await ejecutarTransaccionAcid(async (tx) => {
      const existente = await tx
        .select({
          id: productos.id,
          detalles: productos.detalles,
          sku: productos.sku,
        })
        .from(productos)
        .where(eq(productos.slug, slug))
        .limit(1);

      // Verificar si el SKU candidato ya está usado por otro producto para no violar UNIQUE
      let skuSeguro: string | null = existente[0]?.sku ?? null;
      if (!skuSeguro && skuCandidato) {
        const colision = await tx
          .select({ id: productos.id })
          .from(productos)
          .where(
            existente[0]
              ? and(eq(productos.sku, skuCandidato), ne(productos.id, existente[0].id))
              : eq(productos.sku, skuCandidato)
          )
          .limit(1);
        if (!colision[0]) {
          skuSeguro = skuCandidato;
        }
      }

      let productoId: string;

      if (existente[0]) {
        productoId = existente[0].id;
        await tx
          .update(productos)
          .set({
            sku: skuSeguro,
            precioBaseUsd,
            precioOfertaUsd,
            esOferta,
            estadoStock,
            esDestacado,
            categoriaId,
            lineaId,
            resumenCorto: existente[0].detalles ? undefined : secciones.resumenCorto || null,
            detalles: existente[0].detalles ? undefined : secciones.detalles || null,
            beneficios: existente[0].detalles ? undefined : secciones.beneficios || null,
            modoUso: existente[0].detalles ? undefined : secciones.modoUso || null,
            ingredientesClave: existente[0].detalles
              ? undefined
              : secciones.ingredientesClave || null,
            ingredientesCompletos: secciones.ingredientesCompletos || null,
            metadatosExtra,
            actualizadoEn: new Date(),
          })
          .where(eq(productos.id, productoId));
        actualizados += 1;
      } else {
        const [nuevo] = await tx
          .insert(productos)
          .values({
            slug,
            sku: skuSeguro,
            nombre: sp.title.trim().slice(0, 180),
            resumenCorto: secciones.resumenCorto || null,
            detalles: secciones.detalles || null,
            beneficios: secciones.beneficios || null,
            modoUso: secciones.modoUso || null,
            ingredientesClave: secciones.ingredientesClave || null,
            ingredientesCompletos: secciones.ingredientesCompletos || null,
            precioBaseUsd,
            precioOfertaUsd,
            mostrarPrecio: true,
            estadoStock,
            esDestacado,
            esOferta,
            activo: true,
            ordenVisual: (pagina - 1) * 36 + numeroEnPagina,
            categoriaId,
            lineaId,
            metadatosExtra,
          })
          .returning({ id: productos.id });

        if (!nuevo) throw new Error(`No se pudo insertar ${sp.title}`);
        productoId = nuevo.id;
        creados += 1;
      }

      if (fotosLocales.length > 0) {
        await tx.delete(imagenesProducto).where(eq(imagenesProducto.productoId, productoId));
        await tx.insert(imagenesProducto).values(
          fotosLocales.map((f) => ({
            productoId,
            url: f.url,
            textoAlternativo: sp.title.trim().slice(0, 180),
            ordenVisual: f.ordenVisual,
            esPrincipal: f.esPrincipal,
          }))
        );
      }

      const variantesReales =
        variantesValidas.length > 1 ||
        (variantesValidas.length === 1 && variantesValidas[0]!.etiqueta !== "Estándar")
          ? variantesValidas
          : [];

      if (variantesReales.length > 0) {
        await tx.delete(variantesProducto).where(eq(variantesProducto.productoId, productoId));
        await tx.insert(variantesProducto).values(
          variantesReales.map((v) => ({
            productoId,
            etiqueta: v.etiqueta,
            precioUsd: v.precioUsd,
            disponible: v.disponible,
            ordenVisual: v.ordenVisual,
          }))
        );
      }

      if (necesidadIds.length > 0) {
        await tx.delete(productoNecesidades).where(eq(productoNecesidades.productoId, productoId));
        await tx.insert(productoNecesidades).values(
          necesidadIds.map((necesidadId) => ({
            productoId,
            necesidadId,
          }))
        );
      }
    });

    const infoAcordeones = [
      secciones.detalles ? "Det" : "",
      secciones.beneficios ? "Ben" : "",
      secciones.modoUso ? "Uso" : "",
      secciones.ingredientesCompletos ? "INCI" : "",
    ]
      .filter(Boolean)
      .join("+");

    console.log(
      `  [${numeroEnPagina}/${todosHandles.length}] ${sp.title} → $${precioOfertaUsd ?? precioBaseUsd}${esOferta ? ` (antes $${precioBaseUsd})` : ""} (${fotosLocales.length} gal + ${fotosDetalleLocales.length} det${infoAcordeones ? `, ${infoAcordeones}` : ""}${esDestacado ? " ★" : ""})`
    );
  }

  console.log(
    `\nResumen Página ${pagina} (desde #${desde}): ${creados} nuevos, ${actualizados} actualizados, ${omitidos} omitidos, ${fotosGaleriaDescargadas} fotos galería + ${fotosDetalleDescargadas} banners detalle.`
  );
  if (detenidoPor429En !== null) {
    console.log(`Siguiente comando sugerido: npm run catalog:import -- --pagina=${pagina} --desde=${detenidoPor429En}`);
  }
}

main()
  .catch((err) => {
    console.error("Error durante la importación:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await cerrarPoolDb();
  });
