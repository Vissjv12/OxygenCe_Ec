import { config } from "dotenv";
config({ path: ".env.local" });
config();

import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { eq } from "drizzle-orm";
import { cerrarPoolDb, ejecutarTransaccionAcid } from "../src/core/db";
import {
  configuracionesSitio,
  elementosSeccion,
  necesidadesPiel,
  seccionesSitio,
} from "../src/core/db/schema";

interface ActivoDescarga {
  url: string;
  subcarpeta: string;
  archivo: string;
  etiqueta: string;
}

const CDN_BASE = "https://us.oxygenceuticals.com/cdn/shop/files";

const ACTIVOS_MARCA: ActivoDescarga[] = [
  {
    url: `${CDN_BASE}/logo_ac56f219-cd9c-456b-90ee-a34fdf10cf88.png`,
    subcarpeta: "marca",
    archivo: "logo-principal.png",
    etiqueta: "Logo principal encabezado",
  },
  {
    url: `${CDN_BASE}/NEW_OC_LOGO4.png`,
    subcarpeta: "marca",
    archivo: "favicon.png",
    etiqueta: "Favicon / isotipo O2",
  },
  {
    url: `${CDN_BASE}/OC_Logo_79bc2683-9373-4d0d-8424-e23df7ab547b_1200x1200.jpg`,
    subcarpeta: "marca",
    archivo: "og-logo.jpg",
    etiqueta: "Logo OpenGraph redes",
  },
  {
    url: `${CDN_BASE}/main_meun_1.webp`,
    subcarpeta: "marca",
    archivo: "menu-promo-1.webp",
    etiqueta: "Banner promocional mega-menú 1",
  },
  {
    url: `${CDN_BASE}/2160x1168.png`,
    subcarpeta: "marca",
    archivo: "menu-promo-2.png",
    etiqueta: "Banner promocional mega-menú 2",
  },
];

const ACTIVOS_HERO: ActivoDescarga[] = [
  {
    url: `${CDN_BASE}/2700x850_3895cec6-9128-4cb1-b6ba-c021854ac97f.jpg`,
    subcarpeta: "hero",
    archivo: "slide-01-pc.jpg",
    etiqueta: "Hero Slide 1 (Desktop)",
  },
  {
    url: `${CDN_BASE}/700x850.jpg`,
    subcarpeta: "hero",
    archivo: "slide-01-mo.jpg",
    etiqueta: "Hero Slide 1 (Mobile)",
  },
  {
    url: `${CDN_BASE}/collagen_pc.jpg`,
    subcarpeta: "hero",
    archivo: "slide-02-pc.jpg",
    etiqueta: "Hero Slide 2 (Desktop)",
  },
  {
    url: `${CDN_BASE}/collagen_mo.jpg`,
    subcarpeta: "hero",
    archivo: "slide-02-mo.jpg",
    etiqueta: "Hero Slide 2 (Mobile)",
  },
  {
    url: `${CDN_BASE}/pc_01.jpg`,
    subcarpeta: "hero",
    archivo: "slide-03-pc.jpg",
    etiqueta: "Hero Slide 3 (Desktop)",
  },
  {
    url: `${CDN_BASE}/mo_01.jpg`,
    subcarpeta: "hero",
    archivo: "slide-03-mo.jpg",
    etiqueta: "Hero Slide 3 (Mobile)",
  },
  {
    url: `${CDN_BASE}/04_pc.jpg`,
    subcarpeta: "hero",
    archivo: "slide-04-pc.jpg",
    etiqueta: "Hero Slide 4 (Desktop)",
  },
  {
    url: `${CDN_BASE}/04_mo.jpg`,
    subcarpeta: "hero",
    archivo: "slide-04-mo.jpg",
    etiqueta: "Hero Slide 4 (Mobile)",
  },
];

const ACTIVOS_NECESIDADES: (ActivoDescarga & { slugNecesidad: string })[] = [
  {
    slugNecesidad: "piel-seca",
    url: `${CDN_BASE}/dryskin.png`,
    subcarpeta: "necesidades",
    archivo: "piel-seca.png",
    etiqueta: "Necesidad: Piel Seca",
  },
  {
    slugNecesidad: "lineas-de-expresion",
    url: `${CDN_BASE}/matureskin.png`,
    subcarpeta: "necesidades",
    archivo: "lineas-de-expresion.png",
    etiqueta: "Necesidad: Piel Madura / Líneas",
  },
  {
    slugNecesidad: "piel-sensible",
    url: `${CDN_BASE}/sensitiveskin.png`,
    subcarpeta: "necesidades",
    archivo: "piel-sensible.png",
    etiqueta: "Necesidad: Piel Sensible",
  },
  {
    slugNecesidad: "piel-grasa-imperfecciones",
    url: `${CDN_BASE}/acneskin.png`,
    subcarpeta: "necesidades",
    archivo: "piel-grasa-imperfecciones.png",
    etiqueta: "Necesidad: Piel Grasa / Acné",
  },
];

const ACTIVOS_HISTORIA: ActivoDescarga[] = [
  {
    url: `${CDN_BASE}/01_88eacd7f-be6f-4341-bcdb-02215692ad86.png`,
    subcarpeta: "historia",
    archivo: "home-banner-01.png",
    etiqueta: "Banner Home 01",
  },
  {
    url: `${CDN_BASE}/02_b5a21390-c32e-461a-a3f9-000887d4eb3a.png`,
    subcarpeta: "historia",
    archivo: "home-banner-02.png",
    etiqueta: "Banner Home 02",
  },
  {
    url: `${CDN_BASE}/03_73b07ecb-5106-4400-876c-cb7d2fe6ad7d.png`,
    subcarpeta: "historia",
    archivo: "home-banner-03.png",
    etiqueta: "Banner Home 03",
  },
  {
    url: `${CDN_BASE}/04_df0d51b6-fb35-42ef-a3da-be9ffa74481d.png`,
    subcarpeta: "historia",
    archivo: "home-banner-04.png",
    etiqueta: "Banner Home 04",
  },
  {
    url: `${CDN_BASE}/05_f1dde361-882e-42e6-97cd-9b987fbf6f4b.png`,
    subcarpeta: "historia",
    archivo: "home-banner-05.png",
    etiqueta: "Banner Home 05",
  },
  {
    url: `${CDN_BASE}/06_6e0b36d3-acce-428c-9d76-26dc1713e8a8.png`,
    subcarpeta: "historia",
    archivo: "home-banner-06.png",
    etiqueta: "Banner Home 06",
  },
  {
    url: `${CDN_BASE}/main_videobg.jpg`,
    subcarpeta: "historia",
    archivo: "video-bg.jpg",
    etiqueta: "Fondo sección video Home",
  },
  {
    url: `${CDN_BASE}/brandstory.jpg`,
    subcarpeta: "historia",
    archivo: "brandstory-hero.jpg",
    etiqueta: "Hero Historia de Marca",
  },
  {
    url: `${CDN_BASE}/about_breathe_1024x1024.jpg`,
    subcarpeta: "historia",
    archivo: "about-breathe.jpg",
    etiqueta: "Filosofía: Breathe",
  },
  {
    url: `${CDN_BASE}/about_pure_1024x1024.jpg`,
    subcarpeta: "historia",
    archivo: "about-pure.jpg",
    etiqueta: "Filosofía: Pure Oxygen",
  },
  {
    url: `${CDN_BASE}/about_technology_1024x1024.jpg`,
    subcarpeta: "historia",
    archivo: "about-technology.jpg",
    etiqueta: "Filosofía: Tecnología",
  },
  {
    url: `${CDN_BASE}/about_skin_1024x1024.jpg`,
    subcarpeta: "historia",
    archivo: "about-skin.jpg",
    etiqueta: "Filosofía: Piel Clínica",
  },
  {
    url: `${CDN_BASE}/certification01.jpg`,
    subcarpeta: "historia",
    archivo: "cert-01.jpg",
    etiqueta: "Certificación 01",
  },
  {
    url: `${CDN_BASE}/certification02.jpg`,
    subcarpeta: "historia",
    archivo: "cert-02.jpg",
    etiqueta: "Certificación 02",
  },
  {
    url: `${CDN_BASE}/certification03.jpg`,
    subcarpeta: "historia",
    archivo: "cert-03.jpg",
    etiqueta: "Certificación 03",
  },
  {
    url: `${CDN_BASE}/certification04.jpg`,
    subcarpeta: "historia",
    archivo: "cert-04.jpg",
    etiqueta: "Certificación 04",
  },
  {
    url: `${CDN_BASE}/certification05.jpg`,
    subcarpeta: "historia",
    archivo: "cert-05.jpg",
    etiqueta: "Certificación 05",
  },
  {
    url: `${CDN_BASE}/certification06.jpg`,
    subcarpeta: "historia",
    archivo: "cert-06.jpg",
    etiqueta: "Certificación 06",
  },
];

const ACTIVOS_CLINICAS_Y_TRATAMIENTOS: ActivoDescarga[] = [
  {
    url: `${CDN_BASE}/1920x480.jpg`,
    subcarpeta: "clinicas",
    archivo: "oxyfacial-banner.jpg",
    etiqueta: "Banner Oxyfacial",
  },
  {
    url: `${CDN_BASE}/oxygen-flagships-logo-2.png`,
    subcarpeta: "clinicas",
    archivo: "flagship-logo.png",
    etiqueta: "Logo Oxygen Flagships",
  },
  {
    url: `${CDN_BASE}/oxygen-flagships-2.png`,
    subcarpeta: "clinicas",
    archivo: "flagship-principal.png",
    etiqueta: "Clínica Flagship Principal",
  },
  {
    url: `${CDN_BASE}/oxygen-flagships-bottom-1.png`,
    subcarpeta: "clinicas",
    archivo: "flagship-espacio-01.png",
    etiqueta: "Interior Clínica 01",
  },
  {
    url: `${CDN_BASE}/oxygen-flagships-bottom-2.png`,
    subcarpeta: "clinicas",
    archivo: "flagship-espacio-02.png",
    etiqueta: "Interior Clínica 02",
  },
  {
    url: `${CDN_BASE}/oxygen-flagships-bottom-3.png`,
    subcarpeta: "clinicas",
    archivo: "flagship-espacio-03.png",
    etiqueta: "Interior Clínica 03",
  },
  {
    url: `${CDN_BASE}/oxygen-flagships-bottom-4.png`,
    subcarpeta: "clinicas",
    archivo: "flagship-espacio-04.png",
    etiqueta: "Interior Clínica 04",
  },
  {
    url: `${CDN_BASE}/Maison.png`,
    subcarpeta: "clinicas",
    archivo: "maison-clinica.png",
    etiqueta: "Maison Oxygen Clinic",
  },
  {
    url: `${CDN_BASE}/ADF_O2_PLUS_F.png`,
    subcarpeta: "clinicas",
    archivo: "tratamiento-o2-plus.png",
    etiqueta: "Sistema O2 Plus",
  },
  {
    url: `${CDN_BASE}/HFF_F.png`,
    subcarpeta: "clinicas",
    archivo: "tratamiento-hff.png",
    etiqueta: "Tratamiento HFF",
  },
  {
    url: `${CDN_BASE}/HiFludm_F_98fec6da-55ce-44f7-b48f-8bf443fb2b07.png`,
    subcarpeta: "clinicas",
    archivo: "tratamiento-hifluid.png",
    etiqueta: "Tratamiento HiFluid",
  },
];

const LOGOS_PARTNERS: ActivoDescarga[] = [
  { url: `${CDN_BASE}/logo_30.png`, subcarpeta: "clinicas/logos", archivo: "partner-01.png", etiqueta: "Clínica Aliada 01" },
  { url: `${CDN_BASE}/logo_25_en.jpg`, subcarpeta: "clinicas/logos", archivo: "partner-02.jpg", etiqueta: "Clínica Aliada 02" },
  { url: `${CDN_BASE}/com_logo_aa590027-531c-4f7d-ba27-8630f079aee7.png`, subcarpeta: "clinicas/logos", archivo: "partner-03.png", etiqueta: "Clínica Aliada 03" },
  { url: `${CDN_BASE}/logo_24.jpg`, subcarpeta: "clinicas/logos", archivo: "partner-04.jpg", etiqueta: "Clínica Aliada 04" },
  { url: `${CDN_BASE}/logo_33.png`, subcarpeta: "clinicas/logos", archivo: "partner-05.png", etiqueta: "Clínica Aliada 05" },
  { url: `${CDN_BASE}/logo_32.png`, subcarpeta: "clinicas/logos", archivo: "partner-06.png", etiqueta: "Clínica Aliada 06" },
  { url: `${CDN_BASE}/logo_35.png`, subcarpeta: "clinicas/logos", archivo: "partner-07.png", etiqueta: "Clínica Aliada 07" },
  { url: `${CDN_BASE}/logo_21.jpg`, subcarpeta: "clinicas/logos", archivo: "partner-08.jpg", etiqueta: "Clínica Aliada 08" },
  { url: `${CDN_BASE}/000Clinic_logo_-_X.png`, subcarpeta: "clinicas/logos", archivo: "partner-09.png", etiqueta: "000 Clinic" },
  { url: `${CDN_BASE}/Bailor_logo.png`, subcarpeta: "clinicas/logos", archivo: "partner-10.png", etiqueta: "Bailor Clinic" },
  { url: `${CDN_BASE}/bello_logo.png`, subcarpeta: "clinicas/logos", archivo: "partner-11.png", etiqueta: "Bello Clinic" },
  { url: `${CDN_BASE}/DA_-BEIGE.png`, subcarpeta: "clinicas/logos", archivo: "partner-12.png", etiqueta: "DA Clinic" },
  { url: `${CDN_BASE}/lacell_logo_br.png`, subcarpeta: "clinicas/logos", archivo: "partner-13.png", etiqueta: "Lacell Clinic" },
  { url: `${CDN_BASE}/Aioo_logo_br.png`, subcarpeta: "clinicas/logos", archivo: "partner-14.png", etiqueta: "Aioo Clinic" },
  { url: `${CDN_BASE}/Daybeau_logo.jpg`, subcarpeta: "clinicas/logos", archivo: "partner-15.jpg", etiqueta: "Daybeau Clinic" },
];

function esperar(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function descargarActivo(activo: ActivoDescarga): Promise<string | null> {
  const res = await fetch(activo.url);
  if (!res.ok) {
    console.warn(`  [OMITIDO HTTP ${res.status}] ${activo.etiqueta} (${activo.url})`);
    return null;
  }

  const carpeta = path.join(process.cwd(), "public", "sitio", activo.subcarpeta);
  await mkdir(carpeta, { recursive: true });

  const destino = path.join(carpeta, activo.archivo);
  const buffer = Buffer.from(await res.arrayBuffer());
  await writeFile(destino, buffer);

  return `/sitio/${activo.subcarpeta}/${activo.archivo}`;
}

async function main() {
  console.log("\nDescargando activos visuales oficiales (logos, hero, necesidades, historia, clínicas)...");

  const todos = [
    ...ACTIVOS_MARCA,
    ...ACTIVOS_HERO,
    ...ACTIVOS_NECESIDADES,
    ...ACTIVOS_HISTORIA,
    ...ACTIVOS_CLINICAS_Y_TRATAMIENTOS,
    ...LOGOS_PARTNERS,
  ];

  const rutasOk = new Map<string, string>();
  let descargados = 0;

  for (const activo of todos) {
    const ruta = await descargarActivo(activo);
    if (ruta) {
      rutasOk.set(`${activo.subcarpeta}/${activo.archivo}`, ruta);
      descargados += 1;
    }
    await esperar(80);
  }

  console.log(`Descargados ${descargados}/${todos.length} archivos en public/sitio/. Actualizando Neon...`);

  await ejecutarTransaccionAcid(async (tx) => {
    // 1. Guardar logos de marca en configuraciones_sitio (grupo = 'marca')
    const configsMarca = [
      { clave: "marca_logo_url", valor: rutasOk.get("marca/logo-principal.png") ?? "" },
      { clave: "marca_favicon_url", valor: rutasOk.get("marca/favicon.png") ?? "" },
      { clave: "marca_og_url", valor: rutasOk.get("marca/og-logo.jpg") ?? "" },
      { clave: "marca_menu_promo_1", valor: rutasOk.get("marca/menu-promo-1.webp") ?? "" },
      { clave: "marca_menu_promo_2", valor: rutasOk.get("marca/menu-promo-2.png") ?? "" },
    ].filter((c) => Boolean(c.valor));

    for (const cfg of configsMarca) {
      await tx
        .insert(configuracionesSitio)
        .values({ clave: cfg.clave, grupo: "marca", valor: cfg.valor })
        .onConflictDoUpdate({
          target: configuracionesSitio.clave,
          set: { valor: cfg.valor, actualizadoEn: new Date() },
        });
    }

    // 2. Asociar fotos reales a necesidades_piel
    for (const nec of ACTIVOS_NECESIDADES) {
      const ruta = rutasOk.get(`${nec.subcarpeta}/${nec.archivo}`);
      if (ruta) {
        await tx
          .update(necesidadesPiel)
          .set({ imagenUrl: ruta })
          .where(eq(necesidadesPiel.slug, nec.slugNecesidad));
      }
    }

    // 3. Actualizar Hero Principal con los 4 slides reales (PC + Mobile)
    const slidesHero = [
      {
        titulo: "Dermocosmética Coreana con Oxígeno Puro",
        subtitulo: "Fórmulas clínicas de OxygenCeuticals disponibles en Ecuador con asesoría directa.",
        imagenPc: rutasOk.get("hero/slide-01-pc.jpg") ?? null,
        imagenMovil: rutasOk.get("hero/slide-01-mo.jpg") ?? null,
        textoBoton: "Explorar Catálogo",
        rutaDestino: "/productos",
      },
      {
        titulo: "Cuidado Antiedad y Colágeno Clínico",
        subtitulo: "Potencia la firmeza, hidratación y recuperación cutánea con tecnología coreana.",
        imagenPc: rutasOk.get("hero/slide-02-pc.jpg") ?? null,
        imagenMovil: rutasOk.get("hero/slide-02-mo.jpg") ?? null,
        textoBoton: "Ver Más Vendidos",
        rutaDestino: "/productos?filtro=destacados",
      },
      {
        titulo: "Recuperación Post-Procedimiento",
        subtitulo: "Protocolos calmantes elegidos por clínicas dermatológicas en todo el mundo.",
        imagenPc: rutasOk.get("hero/slide-03-pc.jpg") ?? null,
        imagenMovil: rutasOk.get("hero/slide-03-mo.jpg") ?? null,
        textoBoton: "Consulta tu Piel",
        rutaDestino: "/consulta-piel",
      },
      {
        titulo: "Breathe Life Into Your Skin",
        subtitulo: "Descubre la rutina ideal para tu tipo de piel con atención personalizada en Ecuador.",
        imagenPc: rutasOk.get("hero/slide-04-pc.jpg") ?? null,
        imagenMovil: rutasOk.get("hero/slide-04-mo.jpg") ?? null,
        textoBoton: "Ver Productos",
        rutaDestino: "/productos",
      },
    ].filter((s) => Boolean(s.imagenPc));

    if (slidesHero.length > 0) {
      await tx
        .update(seccionesSitio)
        .set({
          configuracionJson: { slides: slidesHero },
          actualizadoEn: new Date(),
        })
        .where(eq(seccionesSitio.clave, "hero_principal"));
    }

    // 4. Enriquecer sección "sobre_nosotros" con fotos de historia, certificaciones y clínicas aliadas
    const logosPartners = LOGOS_PARTNERS.map((p) => ({
      nombre: p.etiqueta,
      url: rutasOk.get(`${p.subcarpeta}/${p.archivo}`),
    })).filter((p): p is { nombre: string; url: string } => Boolean(p.url));

    const certificaciones = [1, 2, 3, 4, 5, 6]
      .map((n) => rutasOk.get(`historia/cert-0${n}.jpg`))
      .filter((u): u is string => Boolean(u));

    const fotosClinica = [
      rutasOk.get("clinicas/flagship-principal.png"),
      rutasOk.get("clinicas/flagship-espacio-01.png"),
      rutasOk.get("clinicas/flagship-espacio-02.png"),
      rutasOk.get("clinicas/flagship-espacio-03.png"),
      rutasOk.get("clinicas/flagship-espacio-04.png"),
      rutasOk.get("clinicas/maison-clinica.png"),
    ].filter((u): u is string => Boolean(u));

    await tx
      .update(seccionesSitio)
      .set({
        configuracionJson: {
          imagenPrincipal: rutasOk.get("historia/brandstory-hero.jpg") ?? null,
          videoFondo: rutasOk.get("historia/video-bg.jpg") ?? null,
          bannersHistoria: [1, 2, 3, 4, 5, 6]
            .map((n) => rutasOk.get(`historia/home-banner-0${n}.png`))
            .filter((u): u is string => Boolean(u)),
          fotosFilosofia: [
            rutasOk.get("historia/about-breathe.jpg"),
            rutasOk.get("historia/about-pure.jpg"),
            rutasOk.get("historia/about-technology.jpg"),
            rutasOk.get("historia/about-skin.jpg"),
          ].filter((u): u is string => Boolean(u)),
          certificaciones,
          fotosClinica,
          logosPartners,
        },
        actualizadoEn: new Date(),
      })
      .where(eq(seccionesSitio.clave, "sobre_nosotros"));

    // 5. Enriquecer elementos de "tratamientos_ec" con fotos reales de clínicas/Oxyfacial (si existen)
    const [secTratamientos] = await tx
      .select({ id: seccionesSitio.id })
      .from(seccionesSitio)
      .where(eq(seccionesSitio.clave, "tratamientos_ec"))
      .limit(1);

    if (secTratamientos) {
      const existentes = await tx
        .select({ id: elementosSeccion.id, ordenVisual: elementosSeccion.ordenVisual })
        .from(elementosSeccion)
        .where(eq(elementosSeccion.seccionId, secTratamientos.id));

      const fotosTratamientos = [
        rutasOk.get("clinicas/flagship-principal.png"),
        rutasOk.get("clinicas/tratamiento-o2-plus.png"),
        rutasOk.get("clinicas/flagship-espacio-01.png"),
      ].filter((u): u is string => Boolean(u));

      if (existentes.length > 0 && fotosTratamientos.length > 0) {
        for (let i = 0; i < existentes.length; i += 1) {
          const elem = existentes[i]!;
          const urlFoto = fotosTratamientos[i % fotosTratamientos.length]!;
          await tx
            .update(elementosSeccion)
            .set({
              imagenesJson: [
                {
                  url: urlFoto,
                  textoAlternativo: "Protocolo OxygenCeuticals",
                  ordenVisual: 0,
                },
              ],
              actualizadoEn: new Date(),
            })
            .where(eq(elementosSeccion.id, elem.id));
        }
      }
    }
  });

  console.log("Activos visuales vinculados en Neon PostgreSQL correctamente.");
}

main()
  .catch((err) => {
    console.error("Error importando activos del sitio:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await cerrarPoolDb();
  });
