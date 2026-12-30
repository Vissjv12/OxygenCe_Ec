import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  MessageCircle,
  Sparkles,
  Stethoscope,
  Wind,
} from "lucide-react";
import {
  construirEnlaceWhatsAppSeguro,
  obtenerDatosBaseStorefront,
  resolverEnlaceElemento,
} from "@/modules/storefront/application/storefront-service";
import { ScrollFadeIn } from "@/modules/storefront/presentation/ScrollFadeIn";
import { SectionViewTracker } from "@/modules/storefront/presentation/SectionViewTracker";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tratamientos de Piel — Oxygen Ecuador | OxygenCeuticals",
  description:
    "Protocolos profesionales de oxigenoterapia facial, recuperación post-procedimiento e hidratación clínica en Ecuador con tecnología OxygenCeuticals.",
};

interface TarjetaTratamiento {
  id: string;
  etiqueta: string;
  titulo: string;
  descripcion: string;
  imagenUrl: string;
  duracion?: string;
  idealPara?: string;
  textoBoton: string;
  href: string;
  externo: boolean;
  esWhatsApp: boolean;
}

const PASOS_EXPERIENCIA = [
  {
    numero: "01",
    titulo: "Diagnóstico Personalizado",
    descripcion:
      "Evaluación del tipo de piel, nivel de sensibilidad, barrera cutánea y objetivos específicos antes de iniciar.",
  },
  {
    numero: "02",
    titulo: "Limpieza Profunda Oxigenante",
    descripcion:
      "Preparación suave de poros sin agresión mediante limpiadores oxigenantes y exfoliación enzimática controlada.",
  },
  {
    numero: "03",
    titulo: "Infusión de Oxígeno Puro y Activos",
    descripcion:
      "Aplicación de sérums y ampollas concentradas junto a oxígeno puro para potenciar absorción y calma inmediata.",
  },
  {
    numero: "04",
    titulo: "Sellado y Rutina en Casa",
    descripcion:
      "Mascarilla calmante, protección solar clínica y recomendación de productos para prolongar los resultados.",
  },
];

const GALERIA_ESPACIOS = [
  {
    url: "/sitio/clinicas/flagship-espacio-01.png",
    titulo: "Cabina de Oxigenoterapia",
  },
  {
    url: "/sitio/clinicas/flagship-espacio-02.png",
    titulo: "Ambiente Clínico Especializado",
  },
  {
    url: "/sitio/clinicas/flagship-espacio-03.png",
    titulo: "Evaluación Dermocosmética",
  },
  {
    url: "/sitio/clinicas/flagship-espacio-04.png",
    titulo: "Protocolos Post-Procedimiento",
  },
];

export default async function TratamientosPage() {
  const { config, secciones } = await obtenerDatosBaseStorefront();
  const secTratamientos = secciones.find((s) => s.clave === "tratamientos_ec");

  // Respeta el interruptor ON/OFF de "Partes de mi Página" en /admin/secciones
  if (secTratamientos && !secTratamientos.habilitada) {
    notFound();
  }

  const whatsappGeneralHref = construirEnlaceWhatsAppSeguro(
    config.whatsapp.numero,
    "Hola, quisiera recibir información y disponibilidad sobre los tratamientos faciales de Oxygen Ecuador."
  );

  const elementosActivos = (secTratamientos?.elementos ?? []).filter((e) => e.activo);

  const tratamientosTemplateBase: TarjetaTratamiento[] = [
    {
      id: "tpl-oxyfacial",
      etiqueta: "Oxigenoterapia Facial · Protocolo Insignia",
      titulo: "Oxyfacial — Revitalización con Oxígeno Puro",
      descripcion:
        "Tratamiento facial no invasivo que combina infusión de oxígeno puro con concentrados botánicos y ácido hialurónico para devolver luminosidad, frescura e hidratación profunda desde la primera sesión.",
      imagenUrl: "/sitio/clinicas/flagship-principal.png",
      duracion: "60 min (referencial)",
      idealPara: "Piel apagada, deshidratada o fatigada",
      textoBoton: "Consultar disponibilidad",
      href: construirEnlaceWhatsAppSeguro(
        config.whatsapp.numero,
        "Hola, deseo consultar sobre el tratamiento Oxyfacial en Oxygen Ecuador."
      ),
      externo: true,
      esWhatsApp: true,
    },
    {
      id: "tpl-post-care",
      etiqueta: "Recuperación Clínica · Post Care",
      titulo: "Protocolo Calmante Post-Procedimiento",
      descripcion:
        "Diseñado para enfriar, desinflamar y restaurar la barrera cutánea sensibilizada después de procedimientos estéticos o dermatológicos, utilizando complejos calmantes y mascarillas Ceutisome.",
      imagenUrl: "/sitio/clinicas/tratamiento-o2-plus.png",
      duracion: "45 min (referencial)",
      idealPara: "Piel sensible, enrojecida o post-procedimiento",
      textoBoton: "Solicitar asesoría",
      href: construirEnlaceWhatsAppSeguro(
        config.whatsapp.numero,
        "Hola, deseo consultar sobre el Protocolo Calmante Post-Procedimiento en Oxygen Ecuador."
      ),
      externo: true,
      esWhatsApp: true,
    },
    {
      id: "tpl-ceutisome",
      etiqueta: "Infusión Intensiva · Antiedad y Luminosidad",
      titulo: "Terapia Intensiva Ceutisome y Reafirmación",
      descripcion:
        "Protocolo enfocado en mejorar textura, tono desigual y líneas finas mediante ampollas personalizadas de alta absorción y técnicas de oxigenación facial profesional.",
      imagenUrl: "/sitio/clinicas/tratamiento-hifluid.png",
      duracion: "60 – 75 min (referencial)",
      idealPara: "Signos de edad, manchas o pérdida de firmeza",
      textoBoton: "Consultar protocolo",
      href: construirEnlaceWhatsAppSeguro(
        config.whatsapp.numero,
        "Hola, deseo consultar sobre la Terapia Intensiva Ceutisome en Oxygen Ecuador."
      ),
      externo: true,
      esWhatsApp: true,
    },
  ];

  // Si el administrador creó elementos en /admin/secciones, se muestran primero
  const tratamientosDesdePanel: TarjetaTratamiento[] = elementosActivos.map((el, idx) => {
    const enlace = resolverEnlaceElemento(el, config.whatsapp.numero);
    const fotosFallback = [
      "/sitio/clinicas/flagship-principal.png",
      "/sitio/clinicas/tratamiento-o2-plus.png",
      "/sitio/clinicas/tratamiento-hifluid.png",
    ];
    return {
      id: el.id,
      etiqueta: el.subtitulo || "Oxygen Ecuador · Protocolo Facial",
      titulo: el.titulo,
      descripcion:
        el.descripcion ||
        "Protocolo dermocosmético personalizado con tecnología de oxígeno puro OxygenCeuticals.",
      imagenUrl: el.imagenesJson[0]?.url || fotosFallback[idx % fotosFallback.length]!,
      textoBoton: el.textoBoton || "Consultar por WhatsApp",
      href: enlace.href,
      externo: enlace.externo,
      esWhatsApp: el.tipoRedireccion === "whatsapp",
    };
  });

  // Si en el panel solo existe 1 elemento semilla, complementamos con la maqueta para mostrar la estructura completa
  const tarjetasMostrar: TarjetaTratamiento[] =
    tratamientosDesdePanel.length >= 2
      ? tratamientosDesdePanel
      : [
          ...tratamientosDesdePanel,
          ...tratamientosTemplateBase.slice(tratamientosDesdePanel.length),
        ];

  return (
    <div className="bg-white">
      <SectionViewTracker seccion="Tratamientos (Oxygen Ecuador)" />

      {/* 1. Hero de Tratamientos — Oxygen Ecuador */}
      <section className="relative overflow-hidden bg-[#1e3a57] text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/sitio/clinicas/oxyfacial-banner.jpg"
          alt="Tratamientos Faciales Oxygen Ecuador"
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#13263a]/85 via-[#1e3a57]/65 to-transparent" />

        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="max-w-2xl space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] backdrop-blur-xs">
              <Wind className="h-3.5 w-3.5 text-sky-200" />
              <span>Oxygen Ecuador · Cuidado en Cabina</span>
            </span>

            <h1 className="font-serif text-3xl font-semibold leading-tight sm:text-5xl">
              {secTratamientos?.titulo || "Tratamientos Faciales — Oxygen Ecuador"}
            </h1>

            <p className="text-base leading-relaxed text-white/90 sm:text-lg">
              {secTratamientos?.subtitulo ||
                "Espacio dedicado a protocolos profesionales de oxigenoterapia, hidratación profunda y recuperación post-procedimiento adaptados a las necesidades de tu piel en Ecuador."}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={whatsappGeneralHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-[25px] bg-white px-7 py-3 text-sm font-semibold text-oxy-blue transition hover:bg-oxy-ice"
              >
                <MessageCircle className="h-4 w-4 text-whatsapp" />
                <span>Consultar / Agendar por WhatsApp</span>
              </a>
              <a
                href="#protocolos"
                className="inline-flex items-center gap-2 rounded-[25px] border border-white/75 px-6 py-3 text-sm font-medium text-white transition hover:bg-white/10"
              >
                <span>Ver protocolos</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Franja de beneficios clave */}
      <section className="border-b border-oxy-border bg-oxy-ice/70 px-4 py-8 sm:px-6">
        <div className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-3">
          {[
            {
              icono: Sparkles,
              titulo: "Fórmulas Originales Coreanas",
              texto: "Activos dermocosméticos OxygenCeuticals enfocados en alta tolerancia.",
            },
            {
              icono: Stethoscope,
              titulo: "Enfoque Post-Procedimiento",
              texto: "Protocolos pensados para calmar, hidratar y fortalecer pieles sensibles.",
            },
            {
              icono: CheckCircle2,
              titulo: "Atención Personalizada",
              texto: "Coordinación directa por WhatsApp para evaluar tu piel antes de cada sesión.",
            },
          ].map((item) => {
            const Icono = item.icono;
            return (
              <div key={item.titulo} className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-oxy-blue shadow-xs">
                  <Icono className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-oxy-title">{item.titulo}</h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-oxy-body">{item.texto}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Listado de Protocolos / Tratamientos de Piel (editable desde /admin/secciones) */}
      <section id="protocolos" className="px-4 py-16 sm:px-6 sm:py-20">
        <ScrollFadeIn className="mx-auto max-w-6xl space-y-12">
          <div className="mx-auto max-w-2xl text-center space-y-2.5">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-oxy-blue">
              Protocolos de Piel
            </span>
            <h2 className="font-serif text-3xl font-semibold text-oxy-title sm:text-4xl">
              Nuestros Tratamientos con Oxígeno
            </h2>
            <p className="text-sm leading-relaxed text-oxy-body sm:text-base">
              Cada protocolo se adapta al estado actual de tu piel y puede administrarse o
              actualizarse directamente desde el panel de control.
            </p>
          </div>

          <div className="space-y-10">
            {tarjetasMostrar.map((trat, idx) => {
              const invertir = idx % 2 === 1;
              return (
                <article
                  key={trat.id}
                  className="grid items-center overflow-hidden rounded-2xl border border-oxy-border bg-white shadow-xs md:grid-cols-2"
                >
                  <div
                    className={`aspect-[4/3] w-full overflow-hidden bg-oxy-surface ${
                      invertir ? "md:order-2" : ""
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={trat.imagenUrl}
                      alt={trat.titulo}
                      className="h-full w-full object-cover transition duration-500 hover:scale-105"
                    />
                  </div>

                  <div className="space-y-4 p-8 sm:p-11">
                    <span className="inline-block rounded-full bg-oxy-ice px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-oxy-blue">
                      {trat.etiqueta}
                    </span>

                    <h3 className="font-serif text-2xl font-semibold text-oxy-title sm:text-3xl">
                      {trat.titulo}
                    </h3>

                    <p className="whitespace-pre-line text-sm leading-relaxed text-oxy-body sm:text-base">
                      {trat.descripcion}
                    </p>

                    {(trat.duracion || trat.idealPara) && (
                      <div className="flex flex-wrap gap-3 pt-1 text-xs text-oxy-body">
                        {trat.duracion && (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-oxy-border bg-slate-50 px-3 py-1.5 font-medium text-oxy-title">
                            <Clock className="h-3.5 w-3.5 text-oxy-blue" />
                            {trat.duracion}
                          </span>
                        )}
                        {trat.idealPara && (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-oxy-border bg-slate-50 px-3 py-1.5 font-medium text-oxy-title">
                            <Sparkles className="h-3.5 w-3.5 text-oxy-blue" />
                            {trat.idealPara}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="pt-2">
                      {trat.externo ? (
                        <a
                          href={trat.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-[25px] bg-oxy-blue px-7 py-2.5 text-sm font-medium text-white transition hover:bg-oxy-blue-dark"
                        >
                          {trat.esWhatsApp && <MessageCircle className="h-4 w-4 text-whatsapp" />}
                          <span>{trat.textoBoton}</span>
                        </a>
                      ) : (
                        <Link
                          href={trat.href}
                          className="inline-flex items-center gap-2 rounded-[25px] bg-oxy-blue px-7 py-2.5 text-sm font-medium text-white transition hover:bg-oxy-blue-dark"
                        >
                          <span>{trat.textoBoton}</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </ScrollFadeIn>
      </section>

      {/* 4. Cómo funciona tu sesión (4 pasos) */}
      <section className="bg-oxy-ice px-4 py-16 sm:px-6 sm:py-20">
        <ScrollFadeIn className="mx-auto max-w-6xl space-y-12">
          <div className="mx-auto max-w-2xl text-center space-y-2.5">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-oxy-blue">
              Experiencia Paso a Paso
            </span>
            <h2 className="font-serif text-3xl font-semibold text-oxy-title">
              ¿Qué incluye cada protocolo facial?
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PASOS_EXPERIENCIA.map((paso) => (
              <div
                key={paso.numero}
                className="rounded-2xl border border-oxy-border bg-white p-6 space-y-3 shadow-xs"
              >
                <span className="font-serif text-3xl font-semibold text-oxy-blue/30">
                  {paso.numero}
                </span>
                <h3 className="text-base font-bold text-oxy-title">{paso.titulo}</h3>
                <p className="text-xs leading-relaxed text-oxy-body sm:text-sm">
                  {paso.descripcion}
                </p>
              </div>
            ))}
          </div>
        </ScrollFadeIn>
      </section>

      {/* 5. Galería referencial de cabina y equipamiento */}
      <section className="px-4 py-16 sm:px-6 sm:py-20">
        <ScrollFadeIn className="mx-auto max-w-6xl space-y-10">
          <div className="mx-auto max-w-2xl text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-oxy-blue">
              Estándar Clínico OxygenCeuticals
            </span>
            <h2 className="font-serif text-2xl font-semibold text-oxy-title sm:text-3xl">
              Espacios y Tecnología de Oxigenoterapia
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {GALERIA_ESPACIOS.map((foto) => (
              <figure
                key={foto.url}
                className="overflow-hidden rounded-xl border border-oxy-border bg-white"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={foto.url}
                  alt={foto.titulo}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
                <figcaption className="px-4 py-3 text-center text-xs font-medium text-oxy-body">
                  {foto.titulo}
                </figcaption>
              </figure>
            ))}
          </div>
        </ScrollFadeIn>
      </section>

      {/* 6. CTA Final — Consulta y continuidad en casa */}
      <section className="bg-gradient-to-r from-[#28486b] via-oxy-blue to-[#3d6d9c] px-4 py-16 text-white sm:px-6">
        <ScrollFadeIn className="mx-auto max-w-3xl text-center space-y-5">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-200">
            Oxygen Ecuador · Asesoría Directa
          </span>
          <h2 className="font-serif text-2xl font-semibold sm:text-3xl">
            ¿Quieres saber qué tratamiento o rutina conviene a tu piel?
          </h2>
          <p className="text-sm leading-relaxed text-white/90 sm:text-base">
            Escríbenos directamente por WhatsApp para coordinar una valoración o realiza primero
            nuestra consulta rápida de piel en línea.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href={whatsappGeneralHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-[25px] bg-white px-7 py-3 text-sm font-semibold text-oxy-blue transition hover:bg-oxy-ice"
            >
              <MessageCircle className="h-4 w-4 text-whatsapp" />
              <span>Hablar por WhatsApp</span>
            </a>
            <Link
              href="/consulta-piel"
              className="inline-flex items-center gap-2 rounded-[25px] border border-white/70 px-7 py-3 text-sm font-medium text-white transition hover:bg-white/10"
            >
              <span>Hacer Consulta de Piel</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </ScrollFadeIn>
      </section>
    </div>
  );
}
