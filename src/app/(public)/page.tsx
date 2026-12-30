import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import {
  construirEnlaceWhatsAppSeguro,
  obtenerDatosBaseStorefront,
  obtenerProductosPortada,
  resolverEnlaceElemento,
} from "@/modules/storefront/application/storefront-service";
import { HeroCarousel, type SlideHero } from "@/modules/storefront/presentation/HeroCarousel";
import { ProductGalleryGrid } from "@/modules/storefront/presentation/ProductGalleryGrid";
import { ScrollFadeIn } from "@/modules/storefront/presentation/ScrollFadeIn";
import { SectionViewTracker } from "@/modules/storefront/presentation/SectionViewTracker";

export const dynamic = "force-dynamic";

interface SlideConfigJson {
  id?: string;
  etiqueta?: string;
  titulo?: string;
  subtitulo?: string;
  imagenPc?: string | null;
  imagenMovil?: string | null;
  textoBoton?: string;
  rutaDestino?: string;
}

interface LogoPartner {
  nombre: string;
  url: string;
}

const coleccionesPielOficiales = [
  {
    slug: "piel-seca",
    nombre: "Piel Seca",
    subtitulo: "Hidratación O₂",
    imagenDefault: "/sitio/necesidades/piel-seca.png",
  },
  {
    slug: "lineas-de-expresion",
    nombre: "Piel Madura",
    subtitulo: "Anti-Edad",
    imagenDefault: "/sitio/necesidades/lineas-de-expresion.png",
  },
  {
    slug: "piel-sensible",
    nombre: "Piel Sensible",
    subtitulo: "Calmante",
    imagenDefault: "/sitio/necesidades/piel-sensible.png",
  },
  {
    slug: "piel-grasa-imperfecciones",
    nombre: "Piel Grasa / Acné",
    subtitulo: "Purificante",
    imagenDefault: "/sitio/necesidades/piel-grasa-imperfecciones.png",
  },
];

const slidesHeroDefault: SlideHero[] = [
  {
    id: "hero-blue-aura",
    etiqueta: "Línea Blue Aura · Oxígeno Puro",
    titulo: "Hidrata y revitaliza tu piel con oxígeno puro",
    subtitulo:
      "Fórmulas dermocosméticas coreanas de OxygenCeuticals disponibles en Ecuador con asesoría personalizada.",
    imagenUrl: "/sitio/hero/slide-01-pc.jpg",
    imagenMovilUrl: "/sitio/hero/slide-01-mo.jpg",
    textoBoton: "Explorar Blue Aura",
    href: "/productos?linea=blue-aura",
    externo: false,
  },
  {
    id: "hero-bio-matrix",
    etiqueta: "Cuidado Intensivo Antiedad",
    titulo: "Bio Matrix LYO Velvet Kit",
    subtitulo:
      "Colágeno liofilizado y nutrición profunda para firmeza, elasticidad y recuperación cutánea.",
    imagenUrl: "/sitio/hero/slide-02-pc.jpg",
    imagenMovilUrl: "/sitio/hero/slide-02-mo.jpg",
    textoBoton: "Ver Producto",
    href: "/productos/bio-matrix-lyo-velvet-kit",
    externo: false,
  },
  {
    id: "hero-ceuti-shot",
    etiqueta: "Renovación Celular en 4 Semanas",
    titulo: "i Fill Ceuti-Shot",
    subtitulo:
      "Microestructuras disolubles con ácido hialurónico, NAD+ y exosomas de alta precisión clínica.",
    imagenUrl: "/sitio/hero/slide-03-pc.jpg",
    imagenMovilUrl: "/sitio/hero/slide-03-mo.jpg",
    textoBoton: "Descubrir Línea",
    href: "/productos?linea=i-fill-ceuti-shot",
    externo: false,
  },
  {
    id: "hero-brightening",
    etiqueta: "Luminosidad y Cuidado Post-Procedimiento",
    titulo: "Breathe Life Into Your Skin",
    subtitulo:
      "Encuentra tu rutina ideal con nuestro catálogo oficial y consulta directa por WhatsApp en Ecuador.",
    imagenUrl: "/sitio/hero/slide-04-pc.jpg",
    imagenMovilUrl: "/sitio/hero/slide-04-mo.jpg",
    textoBoton: "Ver Más Vendidos",
    href: "/productos?destacados=1",
    externo: false,
  },
];

export default async function StorefrontHomePage() {
  const [{ config, secciones, taxonomias }, productosPortada] = await Promise.all([
    obtenerDatosBaseStorefront(),
    obtenerProductosPortada(),
  ]);

  const whatsappGeneralHref = construirEnlaceWhatsAppSeguro(
    config.whatsapp.numero,
    "Hola, quisiera asesoría personalizada sobre OxygenCeuticals Ecuador."
  );

  const seccionesPortada = secciones.filter(
    (s) => s.habilitada && s.clave !== "anuncio_superior"
  );

  const seccionesConFondo = seccionesPortada.map((sec, idx) => {
    const previosSinHero = seccionesPortada
      .slice(0, idx)
      .filter((s) => s.clave !== "hero").length;
    return {
      sec,
      fondoAlterno: previosSinHero % 2 === 1 ? "bg-oxy-ice" : "bg-white",
    };
  });

  const imagenPorNecesidad = new Map(
    taxonomias.necesidades.map((n) => [n.slug, n.imagenUrl ?? null])
  );

  return (
    <div>
      <SectionViewTracker seccion="Portada (Inicio)" />
      {seccionesConFondo.map(({ sec, fondoAlterno }) => {
        if (sec.clave === "hero") {
          const elementosActivos = sec.elementos.filter((e) => e.activo);
          const slidesConfig = Array.isArray(
            (sec.configuracionJson as { slides?: SlideConfigJson[] } | null)?.slides
          )
            ? ((sec.configuracionJson as { slides: SlideConfigJson[] }).slides ?? [])
            : [];

          let slides: SlideHero[];
          if (elementosActivos.length > 0) {
            slides = elementosActivos.map((el) => {
              const enlace = resolverEnlaceElemento(el, config.whatsapp.numero);
              return {
                id: el.id,
                etiqueta: el.subtitulo || "OxygenCeuticals Ecuador",
                titulo: el.titulo,
                subtitulo:
                  el.descripcion ||
                  "Dermocosmética profesional coreana con oxígeno puro disponible en Ecuador.",
                imagenUrl: el.imagenesJson[0]?.url,
                imagenMovilUrl: el.imagenesJson[1]?.url,
                textoBoton: el.textoBoton || "Explorar Catálogo",
                href: enlace.href,
                externo: enlace.externo,
              };
            });
          } else if (slidesConfig.length > 0) {
            slides = slidesConfig.map((s, idx) => ({
              id: s.id || `slide-cfg-${idx}`,
              etiqueta: s.etiqueta || "OxygenCeuticals Ecuador",
              titulo: s.titulo || "Dermocosmética Coreana con Oxígeno Puro",
              subtitulo:
                s.subtitulo ||
                "Fórmulas clínicas originales de OxygenCeuticals con asesoría directa en Ecuador.",
              imagenUrl: s.imagenPc ?? undefined,
              imagenMovilUrl: s.imagenMovil ?? undefined,
              textoBoton: s.textoBoton || "Explorar Catálogo",
              href: s.rutaDestino || "/productos",
              externo: false,
            }));
          } else {
            slides = slidesHeroDefault;
          }

          return (
            <HeroCarousel
              key={sec.id}
              slides={slides}
              whatsappGeneralHref={whatsappGeneralHref}
            />
          );
        }

        if (sec.clave === "mas_vendidos") {
          return (
            <section key={sec.id} className={`${fondoAlterno} px-4 py-16 sm:px-6`}>
              <ScrollFadeIn className="mx-auto max-w-7xl">
                <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold uppercase tracking-wide text-oxy-title sm:text-3xl">
                      {sec.titulo}
                    </h2>
                    {sec.subtitulo && (
                      <p className="mt-1.5 text-sm text-oxy-body">{sec.subtitulo}</p>
                    )}
                  </div>
                  <Link
                    href="/productos?destacados=1"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-oxy-blue transition hover:opacity-75"
                  >
                    <span>Ver todos los más vendidos</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                {productosPortada.length > 0 ? (
                  <ProductGalleryGrid
                    productos={productosPortada.slice(0, 8)}
                    whatsapp={config.whatsapp}
                    columnas={4}
                  />
                ) : (
                  <p className="text-sm text-oxy-body">
                    Agrega productos desde el panel administrativo para mostrarlos aquí.
                  </p>
                )}
              </ScrollFadeIn>
            </section>
          );
        }

        if (sec.clave === "colecciones_piel") {
          return (
            <section key={sec.id} className={`${fondoAlterno} px-4 py-16 sm:px-6`}>
              <ScrollFadeIn className="mx-auto max-w-6xl text-center">
                <h2 className="text-2xl font-bold uppercase tracking-wide text-oxy-title sm:text-3xl">
                  {sec.titulo}
                </h2>
                {sec.subtitulo && (
                  <p className="mt-2 text-sm text-oxy-body">{sec.subtitulo}</p>
                )}

                <div className="mt-12 grid grid-cols-2 gap-8 md:grid-cols-4">
                  {coleccionesPielOficiales.map((col) => {
                    const urlFoto = imagenPorNecesidad.get(col.slug) || col.imagenDefault;
                    return (
                      <Link
                        key={col.slug}
                        href={`/productos?necesidad=${col.slug}`}
                        className="group flex flex-col items-center"
                      >
                        <div className="relative h-36 w-36 overflow-hidden rounded-full border-4 border-white bg-oxy-surface shadow-sm transition duration-300 group-hover:scale-105 group-hover:shadow-md sm:h-44 sm:w-44">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={urlFoto}
                            alt={col.nombre}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                          />
                        </div>
                        <span className="mt-4 text-sm font-semibold text-oxy-title transition group-hover:text-oxy-blue">
                          {col.nombre}
                        </span>
                        <span className="text-xs text-oxy-body">{col.subtitulo}</span>
                      </Link>
                    );
                  })}
                </div>
              </ScrollFadeIn>
            </section>
          );
        }

        if (sec.clave === "bento_destacados") {
          return (
            <section key={sec.id} className={`${fondoAlterno} px-4 py-16 sm:px-6`}>
              <ScrollFadeIn className="mx-auto max-w-7xl space-y-5">
                {/* Fila 1: 4 bloques fotográficos fieles al Bento del sitio original */}
                <div className="grid gap-5 md:grid-cols-3">
                  <Link
                    href="/productos"
                    className="group relative flex min-h-[280px] flex-col justify-end overflow-hidden bg-[#1e3a57] p-8 text-white md:col-span-1"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/sitio/historia/home-banner-01.png"
                      alt="Skincare OxygenCeuticals"
                      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#12263a]/85 via-[#12263a]/30 to-transparent" />
                    <div className="relative space-y-2">
                      <span className="text-xs uppercase tracking-widest text-sky-200">
                        Basado en Oxígeno
                      </span>
                      <h3 className="text-2xl font-bold">SKINCARE</h3>
                      <span className="mt-3 inline-block rounded-[25px] border border-white px-6 py-2 text-xs font-medium text-white transition group-hover:bg-white group-hover:text-oxy-blue">
                        Explorar Catálogo
                      </span>
                    </div>
                  </Link>

                  <Link
                    href="/productos?necesidad=post-procedimiento"
                    className="group relative flex min-h-[280px] flex-col justify-end overflow-hidden bg-[#1e3a57] p-8 text-white md:col-span-2"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/sitio/historia/home-banner-02.png"
                      alt="Post Care y Ceutisome"
                      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#12263a]/85 via-[#12263a]/35 to-transparent" />
                    <div className="relative space-y-2">
                      <span className="text-xs uppercase tracking-widest text-sky-200">
                        Cuidado Especializado
                      </span>
                      <h3 className="text-2xl font-bold">POST CARE &amp; CEUTISOME</h3>
                      <p className="max-w-lg text-sm text-white/90">
                        Fórmulas desarrolladas para calmar, hidratar y acelerar la recuperación de
                        la barrera cutánea tras procedimientos.
                      </p>
                      <span className="mt-3 inline-block rounded-[25px] border border-white px-6 py-2 text-xs font-medium text-white transition group-hover:bg-white group-hover:text-oxy-blue">
                        Ver Línea Post Care
                      </span>
                    </div>
                  </Link>
                </div>

                {/* Fila 2 */}
                <div className="grid gap-5 md:grid-cols-3">
                  <Link
                    href="/productos?linea=professional-line"
                    className="group relative flex min-h-[260px] flex-col justify-end overflow-hidden bg-[#1e3a57] p-8 text-white md:col-span-2"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/sitio/historia/home-banner-03.png"
                      alt="Sistema Estético y Línea Profesional"
                      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#12263a]/85 via-[#12263a]/30 to-transparent" />
                    <div className="relative space-y-2">
                      <span className="text-xs uppercase tracking-widest text-sky-200">
                        Tecnología Dermatológica Coreana
                      </span>
                      <h3 className="text-2xl font-bold">LÍNEA PROFESIONAL &amp; SKIN BARRIER</h3>
                      <span className="mt-3 inline-block rounded-[25px] border border-white px-6 py-2 text-xs font-medium text-white transition group-hover:bg-white group-hover:text-oxy-blue">
                        Descubrir Líneas
                      </span>
                    </div>
                  </Link>

                  <a
                    href={whatsappGeneralHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative flex min-h-[260px] flex-col justify-end overflow-hidden bg-[#1e3a57] p-8 text-white md:col-span-1"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/sitio/historia/home-banner-04.png"
                      alt="Atención personalizada en Ecuador"
                      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#12263a]/85 via-[#12263a]/35 to-transparent" />
                    <div className="relative space-y-2">
                      <span className="text-xs uppercase tracking-widest text-sky-200">
                        Atención Personalizada
                      </span>
                      <h3 className="text-2xl font-bold">ECUADOR</h3>
                      <span className="mt-3 inline-flex items-center gap-2 rounded-[25px] border border-white px-6 py-2 text-xs font-medium text-white transition group-hover:bg-white group-hover:text-oxy-blue">
                        <MessageCircle className="h-3.5 w-3.5 text-whatsapp" />
                        <span>Escribir ahora</span>
                      </span>
                    </div>
                  </a>
                </div>

                {/* Banners editoriales oficiales 05 y 06 del Home original */}
                <div className="grid gap-5 pt-2 md:grid-cols-2">
                  <Link
                    href="/productos?categoria=herramientas-y-accesorios"
                    className="group relative flex min-h-[240px] items-end overflow-hidden bg-[#1e3a57] p-8 text-white"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/sitio/historia/home-banner-05.png"
                      alt="Terapia de Oxígeno — Oxygen Mist Therapy"
                      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#12263a]/85 via-[#12263a]/30 to-transparent" />
                    <div className="relative space-y-1.5">
                      <span className="text-xs uppercase tracking-widest text-sky-200">
                        Oxygen Mist Therapy
                      </span>
                      <h3 className="font-serif text-2xl font-semibold">
                        Terapia de Oxígeno Puro
                      </h3>
                      <p className="text-xs text-white/90 sm:text-sm">
                        Sistemas y concentrados diseñados para maximizar la absorción cutánea.
                      </p>
                    </div>
                  </Link>

                  <Link
                    href="/productos?q=Toner"
                    className="group relative flex min-h-[240px] items-end overflow-hidden bg-[#1e3a57] p-8 text-white"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/sitio/historia/video-bg.jpg"
                      alt="Tríada de Tónicos Calmantes OxygenCeuticals"
                      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#12263a]/85 via-[#12263a]/30 to-transparent" />
                    <div className="relative space-y-1.5">
                      <span className="text-xs uppercase tracking-widest text-sky-200">
                        Cuidado Diario Equilibrante
                      </span>
                      <h3 className="font-serif text-2xl font-semibold">
                        Tríada de Tónicos Calmantes
                      </h3>
                      <p className="text-xs text-white/90 sm:text-sm">
                        Equilibra el pH y prepara tu piel con Nutrient Toner y Skin Balancing Toner.
                      </p>
                    </div>
                  </Link>
                </div>

                {/* Banner panorámico Medical Aesthetic Solutions (06 PC + 06 Móvil) */}
                <Link
                  href="/nosotros"
                  className="group relative block overflow-hidden bg-[#1e3a57]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/sitio/historia/home-banner-06.png"
                    alt="Soluciones Dermocosméticas de Grado Clínico"
                    className="hidden h-64 w-full object-cover transition duration-500 group-hover:scale-102 md:block lg:h-72"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/sitio/historia/home-banner-06-mo.png"
                    alt="Soluciones Dermocosméticas de Grado Clínico"
                    className="block h-64 w-full object-cover md:hidden"
                  />
                  <div className="absolute inset-0 flex items-center bg-gradient-to-r from-[#12263a]/80 via-[#12263a]/40 to-transparent px-8 sm:px-12">
                    <div className="max-w-lg space-y-2.5 text-white">
                      <span className="text-xs uppercase tracking-[0.2em] text-sky-200">
                        Medical Aesthetic Solutions
                      </span>
                      <h3 className="font-serif text-2xl font-semibold sm:text-3xl">
                        Respaldo Dermatológico Coreano con Certificación ISO 22716
                      </h3>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white underline-offset-4 group-hover:underline">
                        <span>Ver Historia y Certificaciones</span>
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </Link>
              </ScrollFadeIn>
            </section>
          );
        }

        if (sec.clave === "tratamientos_ec") {
          const elementos = sec.elementos.filter((e) => e.activo);
          return (
            <section
              id="tratamientos_ec"
              key={sec.id}
              className={`${fondoAlterno} px-4 py-16 sm:px-6`}
            >
              <ScrollFadeIn className="mx-auto max-w-7xl space-y-10">
                <div className="text-center space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-widest text-oxy-blue">
                    Oxygen Ecuador
                  </span>
                  <h2 className="text-2xl font-bold uppercase tracking-wide text-oxy-title sm:text-3xl">
                    {sec.titulo}
                  </h2>
                  {sec.subtitulo && (
                    <p className="mx-auto max-w-2xl text-sm text-oxy-body">{sec.subtitulo}</p>
                  )}
                </div>

                <div className="space-y-8">
                  {elementos.map((el, idx) => {
                    const enlace = resolverEnlaceElemento(el, config.whatsapp.numero);
                    const fotoPrincipal =
                      el.imagenesJson[0]?.url || "/sitio/clinicas/flagship-principal.png";
                    const invertir = idx % 2 === 1;

                    return (
                      <div
                        key={el.id}
                        className="grid items-center overflow-hidden border border-oxy-border bg-white md:grid-cols-2"
                      >
                        <div
                          className={`aspect-[4/3] w-full bg-oxy-surface ${
                            invertir ? "md:order-2" : ""
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={fotoPrincipal}
                            alt={el.titulo}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <div className="space-y-4 p-8 sm:p-12">
                          {el.subtitulo && (
                            <span className="text-xs font-bold uppercase tracking-widest text-oxy-blue">
                              {el.subtitulo}
                            </span>
                          )}
                          <h3 className="text-2xl font-bold text-oxy-title">{el.titulo}</h3>
                          {el.descripcion && (
                            <p className="whitespace-pre-line text-sm leading-relaxed text-oxy-body">
                              {el.descripcion}
                            </p>
                          )}

                          {el.textoBoton && (
                            <div className="pt-2">
                              {enlace.externo ? (
                                <a
                                  href={enlace.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-2 rounded-[25px] bg-oxy-blue px-7 py-2.5 text-sm font-medium text-white transition hover:bg-oxy-blue-dark"
                                >
                                  {el.tipoRedireccion === "whatsapp" && (
                                    <MessageCircle className="h-4 w-4 text-whatsapp" />
                                  )}
                                  <span>{el.textoBoton}</span>
                                </a>
                              ) : (
                                <Link
                                  href={enlace.href}
                                  className="inline-flex items-center gap-2 rounded-[25px] bg-oxy-blue px-7 py-2.5 text-sm font-medium text-white transition hover:bg-oxy-blue-dark"
                                >
                                  <span>{el.textoBoton}</span>
                                </Link>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 text-center">
                  <Link
                    href="/tratamientos"
                    className="inline-flex items-center gap-2 rounded-[25px] border-2 border-oxy-blue px-7 py-2.5 text-sm font-medium text-oxy-blue transition hover:bg-oxy-blue hover:text-white"
                  >
                    <span>Ver página completa de Tratamientos</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </ScrollFadeIn>
            </section>
          );
        }

        if (sec.clave === "quiz_piel") {
          return (
            <section key={sec.id} className={`${fondoAlterno} px-4 py-16 sm:px-6`}>
              <ScrollFadeIn className="mx-auto max-w-5xl rounded-2xl border border-oxy-blue/15 bg-gradient-to-r from-[#eef7fe] via-white to-[#e8f4fc] p-8 sm:p-12 text-center space-y-4">
                <span className="inline-block rounded-full bg-white px-4 py-1 text-xs font-semibold uppercase tracking-widest text-oxy-blue">
                  Consulta de Piel en 1 Minuto
                </span>
                <h2 className="font-serif text-2xl font-semibold text-oxy-title sm:text-3xl">
                  {sec.titulo}
                </h2>
                <p className="mx-auto max-w-2xl text-sm sm:text-base text-oxy-body">
                  {sec.subtitulo ||
                    "¿No sabes qué producto elegir? Responde 6 preguntas rápidas y descubre tu rutina ideal según tu piel y clima en Ecuador."}
                </p>
                <div className="pt-2">
                  <Link
                    href="/consulta-piel"
                    className="inline-flex items-center gap-2 rounded-[25px] bg-oxy-blue px-8 py-3 text-sm font-medium text-white transition hover:bg-oxy-blue-dark"
                  >
                    <span>Hacer el Quiz de Piel</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </ScrollFadeIn>
            </section>
          );
        }

        if (sec.clave === "nosotros") {
          const cfgNosotros = (sec.configuracionJson ?? {}) as {
            logosPartners?: LogoPartner[];
          };
          const logosPartners =
            Array.isArray(cfgNosotros.logosPartners) && cfgNosotros.logosPartners.length > 0
              ? cfgNosotros.logosPartners
              : [
                  { nombre: "Clínica Aliada 01", url: "/sitio/clinicas/logos/partner-01.png" },
                  { nombre: "Clínica Aliada 02", url: "/sitio/clinicas/logos/partner-02.jpg" },
                  { nombre: "Clínica Aliada 03", url: "/sitio/clinicas/logos/partner-03.png" },
                  { nombre: "Clínica Aliada 04", url: "/sitio/clinicas/logos/partner-04.jpg" },
                  { nombre: "000 Clinic", url: "/sitio/clinicas/logos/partner-09.png" },
                  { nombre: "Bailor Clinic", url: "/sitio/clinicas/logos/partner-10.png" },
                  { nombre: "Bello Clinic", url: "/sitio/clinicas/logos/partner-11.png" },
                  { nombre: "DA Clinic", url: "/sitio/clinicas/logos/partner-12.png" },
                  { nombre: "Lacell Clinic", url: "/sitio/clinicas/logos/partner-13.png" },
                  { nombre: "Daybeau Clinic", url: "/sitio/clinicas/logos/partner-15.jpg" },
                ];

          return (
            <div key={sec.id}>
              <section
                id="nosotros"
                className="relative overflow-hidden bg-[#23415f] px-4 py-20 text-white sm:px-6"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/sitio/historia/brandstory-hero.jpg"
                  alt="OxygenCeuticals — Historia de la Marca"
                  className="absolute inset-0 h-full w-full object-cover opacity-25"
                />
                <ScrollFadeIn className="relative mx-auto max-w-4xl text-center space-y-5">
                  <span className="inline-block rounded-full border border-white/25 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em]">
                    Origen Corea del Sur · Dermocosmética con Oxígeno Puro
                  </span>
                  <h2 className="font-serif text-3xl font-semibold sm:text-4xl">{sec.titulo}</h2>
                  <p className="mx-auto max-w-2xl text-base leading-relaxed text-white/90">
                    {sec.subtitulo ||
                      "OxygenCeuticals combina ciencia dermatológica coreana, oxígeno puro y certificaciones ISO 22716 para restaurar la vitalidad y barrera de tu piel. Conoce el origen real de la marca y accede a sus fórmulas en Ecuador."}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                    <Link
                      href="/nosotros"
                      className="inline-flex items-center gap-2 rounded-[25px] bg-white px-7 py-2.5 text-sm font-semibold text-oxy-blue transition hover:bg-oxy-ice"
                    >
                      <span>Conocer la Historia de la Marca</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <a
                      href={whatsappGeneralHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-[25px] border-2 border-white px-7 py-2.5 text-sm font-medium text-white transition hover:bg-white hover:text-oxy-blue"
                    >
                      <MessageCircle className="h-4 w-4 text-whatsapp" />
                      <span>Asesoría en Ecuador</span>
                    </a>
                  </div>
                </ScrollFadeIn>
              </section>

              {/* Tira oficial de clínicas dermatológicas aliadas (logo-list del Home original) */}
              <section className="border-t border-oxy-border bg-white px-4 py-12 sm:px-6">
                <div className="mx-auto max-w-7xl space-y-6 text-center">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-oxy-blue">
                    Respaldado por Clínicas Dermatológicas y Estéticas Internacionales
                  </p>
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-5">
                    {logosPartners.slice(0, 15).map((partner) => (
                      <div
                        key={partner.url}
                        className="oxy-partner-tile flex h-16 items-center justify-center rounded-lg border border-oxy-border/70 bg-white px-3 py-2"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={partner.url}
                          alt={partner.nombre}
                          loading="lazy"
                          className="max-h-10 max-w-full object-contain opacity-80 transition hover:opacity-100"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          );
        }

        // Renderizador genérico Open/Closed para futuras secciones agregadas en PostgreSQL
        const elementosGenericos = sec.elementos.filter((e) => e.activo);
        if (elementosGenericos.length === 0) return null;

        return (
          <section id={sec.clave} key={sec.id} className={`${fondoAlterno} px-4 py-16 sm:px-6`}>
            <ScrollFadeIn className="mx-auto max-w-7xl space-y-8">
              <div className="text-center space-y-1.5">
                <h2 className="text-2xl font-bold uppercase tracking-wide text-oxy-title sm:text-3xl">
                  {sec.titulo}
                </h2>
                {sec.subtitulo && <p className="text-sm text-oxy-body">{sec.subtitulo}</p>}
              </div>
              <div className="grid gap-6 md:grid-cols-3">
                {elementosGenericos.map((el) => {
                  const enlace = resolverEnlaceElemento(el, config.whatsapp.numero);
                  return (
                    <div key={el.id} className="border border-oxy-border bg-white p-6 space-y-3">
                      {el.imagenesJson[0]?.url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={el.imagenesJson[0].url}
                          alt={el.titulo}
                          className="aspect-[4/3] w-full object-cover bg-oxy-surface"
                        />
                      )}
                      <h3 className="text-lg font-bold text-oxy-title">{el.titulo}</h3>
                      {el.descripcion && (
                        <p className="text-sm text-oxy-body leading-relaxed">{el.descripcion}</p>
                      )}
                      {el.textoBoton && (
                        <a
                          href={enlace.href}
                          target={enlace.externo ? "_blank" : undefined}
                          rel={enlace.externo ? "noopener noreferrer" : undefined}
                          className="inline-block rounded-[25px] bg-oxy-blue px-5 py-2 text-xs font-medium text-white hover:bg-oxy-blue-dark"
                        >
                          {el.textoBoton}
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </ScrollFadeIn>
          </section>
        );
      })}
    </div>
  );
}
