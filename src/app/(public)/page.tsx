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

export const revalidate = 60;

const coleccionesPielDefault = [
  {
    slug: "piel-seca",
    nombre: "Piel Seca",
    subtitulo: "Hidratación O₂",
    gradiente: "from-[#d9eefc] via-white to-[#a9d0ee]",
  },
  {
    slug: "lineas-de-expresion",
    nombre: "Piel Madura",
    subtitulo: "Anti-Edad",
    gradiente: "from-[#e6e8fa] via-white to-[#c0cbe9]",
  },
  {
    slug: "piel-sensible",
    nombre: "Piel Sensible",
    subtitulo: "Calmante",
    gradiente: "from-[#e0f4ee] via-white to-[#b4dfd2]",
  },
  {
    slug: "post-procedimiento",
    nombre: "Post-Procedimiento",
    subtitulo: "Post Care",
    gradiente: "from-[#dce8f5] via-white to-[#8fb4d8]",
  },
];

export default async function StorefrontHomePage() {
  const [{ config, secciones }, productosPortada] = await Promise.all([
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

  return (
    <div>
      <SectionViewTracker seccion="Portada (Inicio)" />
      {seccionesConFondo.map(({ sec, fondoAlterno }) => {
        if (sec.clave === "hero") {
          const elementosActivos = sec.elementos.filter((e) => e.activo);
          const slides: SlideHero[] =
            elementosActivos.length > 0
              ? elementosActivos.map((el) => {
                  const enlace = resolverEnlaceElemento(el, config.whatsapp.numero);
                  return {
                    id: el.id,
                    etiqueta: el.subtitulo || "OxygenCeuticals Ecuador",
                    titulo: el.titulo,
                    subtitulo:
                      el.descripcion ||
                      "Dermocosmética profesional coreana con oxígeno puro disponible en Ecuador.",
                    imagenUrl: el.imagenesJson[0]?.url,
                    textoBoton: el.textoBoton || "Explorar Catálogo",
                    href: enlace.href,
                    externo: enlace.externo,
                  };
                })
              : [
                  {
                    id: "default-1",
                    etiqueta: "Dermocosmética Coreana con Oxígeno",
                    titulo: "Hidrata y revitaliza tu piel con oxígeno puro",
                    subtitulo:
                      "Accede en Ecuador a las fórmulas profesionales de OxygenCeuticals para cuidado diario y recuperación post-procedimiento.",
                    textoBoton: "Explorar Catálogo",
                    href: "/productos",
                    externo: false,
                  },
                  {
                    id: "default-2",
                    etiqueta: "Línea Post-Procedimiento · Post Care",
                    titulo: "Recuperación clínica y calma inmediata",
                    subtitulo:
                      "Sérums, fluidos y mascarillas diseñados para fortalecer la barrera cutánea sensible.",
                    textoBoton: "Ver Post Care",
                    href: "/productos?necesidad=post-procedimiento",
                    externo: false,
                  },
                ];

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
                    href="/productos"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-oxy-blue transition hover:opacity-75"
                  >
                    <span>Ver todos los productos</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                {productosPortada.length > 0 ? (
                  <ProductGalleryGrid
                    productos={productosPortada.slice(0, 4)}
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
                  {coleccionesPielDefault.map((col) => (
                    <Link
                      key={col.slug}
                      href={`/productos?necesidad=${col.slug}`}
                      className="group flex flex-col items-center"
                    >
                      <div
                        className={`flex h-36 w-36 items-center justify-center rounded-full border-4 border-white bg-gradient-to-br ${col.gradiente} shadow-xs transition duration-300 group-hover:scale-105 sm:h-44 sm:w-44`}
                      >
                        <span className="text-xs font-bold uppercase tracking-widest text-oxy-blue">
                          {col.subtitulo}
                        </span>
                      </div>
                      <span className="mt-4 text-sm font-medium text-oxy-title transition group-hover:text-oxy-blue">
                        {col.nombre}
                      </span>
                    </Link>
                  ))}
                </div>
              </ScrollFadeIn>
            </section>
          );
        }

        if (sec.clave === "bento_destacados") {
          return (
            <section key={sec.id} className={`${fondoAlterno} px-4 py-16 sm:px-6`}>
              <ScrollFadeIn className="mx-auto max-w-7xl space-y-5">
                <div className="grid gap-5 md:grid-cols-3">
                  <div className="flex min-h-[260px] flex-col justify-end bg-gradient-to-br from-[#355f8a] to-[#5483b0] p-8 text-white md:col-span-1">
                    <span className="text-xs uppercase tracking-widest opacity-85">
                      Basado en Oxígeno
                    </span>
                    <h3 className="mt-1 text-2xl font-bold">SKINCARE</h3>
                    <Link
                      href="/productos"
                      className="mt-5 self-start rounded-[25px] border border-white px-6 py-2 text-xs font-medium text-white transition hover:bg-white hover:text-oxy-blue"
                    >
                      Explorar Catálogo
                    </Link>
                  </div>

                  <div className="flex min-h-[260px] flex-col justify-end bg-gradient-to-r from-[#23415f] via-[#355f8a] to-[#4e7ba8] p-8 text-white md:col-span-2">
                    <span className="text-xs uppercase tracking-widest opacity-85">
                      Cuidado Especializado
                    </span>
                    <h3 className="mt-1 text-2xl font-bold">POST CARE &amp; CEUTISOME</h3>
                    <p className="mt-2 max-w-lg text-sm opacity-90">
                      Fórmulas desarrolladas para calmar, hidratar y acelerar la recuperación de la
                      barrera cutánea.
                    </p>
                    <Link
                      href="/productos?necesidad=post-procedimiento"
                      className="mt-5 self-start rounded-[25px] border border-white px-6 py-2 text-xs font-medium text-white transition hover:bg-white hover:text-oxy-blue"
                    >
                      Ver Línea Post Care
                    </Link>
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-3">
                  <div className="flex min-h-[240px] flex-col justify-end bg-gradient-to-r from-[#3f6d99] to-[#6897c2] p-8 text-white md:col-span-2">
                    <span className="text-xs uppercase tracking-widest opacity-85">
                      Hidratación Inteligente
                    </span>
                    <h3 className="mt-1 text-2xl font-bold">SKIN BARRIER &amp; BLUE AURA</h3>
                    <Link
                      href="/productos?linea=skin-barrier"
                      className="mt-5 self-start rounded-[25px] border border-white px-6 py-2 text-xs font-medium text-white transition hover:bg-white hover:text-oxy-blue"
                    >
                      Descubrir Líneas
                    </Link>
                  </div>

                  <div className="flex min-h-[240px] flex-col justify-end bg-gradient-to-br from-[#2d5278] to-[#355f8a] p-8 text-white md:col-span-1">
                    <span className="text-xs uppercase tracking-widest opacity-85">
                      Atención Personalizada
                    </span>
                    <h3 className="mt-1 text-2xl font-bold">ECUADOR</h3>
                    <a
                      href={whatsappGeneralHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex items-center gap-2 self-start rounded-[25px] border border-white px-6 py-2 text-xs font-medium text-white transition hover:bg-white hover:text-oxy-blue"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-whatsapp" />
                      <span>Escribir ahora</span>
                    </a>
                  </div>
                </div>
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
                    const fotoPrincipal = el.imagenesJson[0]?.url;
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
                          {fotoPrincipal ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={fotoPrincipal}
                              alt={el.titulo}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#e7f3fc] to-[#f7fbff] p-8 text-center">
                              <span className="text-sm font-bold tracking-widest text-oxy-blue">
                                OXYGEN THERAPY · ECUADOR
                              </span>
                              <span className="mt-2 text-xs text-oxy-body">
                                Protocolo profesional de oxigenoterapia
                              </span>
                            </div>
                          )}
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
          return (
            <section
              id="nosotros"
              key={sec.id}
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
