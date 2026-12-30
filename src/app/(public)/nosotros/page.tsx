import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Award, MessageCircle, ShieldCheck, Sparkles, Wind } from "lucide-react";
import {
  construirEnlaceWhatsAppSeguro,
  obtenerDatosBaseStorefront,
} from "@/modules/storefront/application/storefront-service";
import { ScrollFadeIn } from "@/modules/storefront/presentation/ScrollFadeIn";
import { SectionViewTracker } from "@/modules/storefront/presentation/SectionViewTracker";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nosotros — Historia de la Marca | OxygenCeuticals Ecuador",
  description:
    "Conoce el origen coreano de OxygenCeuticals: dermocosmética basada en oxígeno puro respaldada por la ciencia, certificaciones ISO 22716 y más de 600 clínicas dermatológicas aliadas.",
};

interface LogoPartner {
  nombre: string;
  url: string;
}

const PILARES_CIENCIA = [
  {
    titulo: "Fortalece la Barrera de Defensa Natural",
    descripcion:
      "Nuestras soluciones basadas en oxígeno puro calman la piel irritada y aceleran su recuperación estimulando la respiración celular cutánea.",
    imagen: "/sitio/historia/about-technology.jpg",
    icono: ShieldCheck,
  },
  {
    titulo: "Cuidado Purificante Profundo",
    descripcion:
      "El oxígeno incrementa el metabolismo cutáneo, favoreciendo la renovación celular y la eliminación natural de impurezas y toxinas de la piel.",
    imagen: "/sitio/historia/about-skin.jpg",
    icono: Wind,
  },
  {
    titulo: "Efectos Antioxidantes y Equilibrio de pH",
    descripcion:
      "Las fórmulas oxigenadas ayudan a neutralizar los radicales libres asociados al envejecimiento prematuro mientras equilibran el pH natural de la piel.",
    imagen: "/sitio/historia/about-pure.jpg",
    icono: Sparkles,
  },
];

const CERTIFICACIONES_ORIGINALES = [
  {
    imagen: "/sitio/historia/cert-01.jpg",
    titulo: "Dispositivo Estético de Oxígeno",
    descripcion:
      "Equipo estético patentado que mezcla y pulveriza automáticamente soluciones dermocosméticas infundidas con oxígeno puro.",
  },
  {
    imagen: "/sitio/historia/cert-02.jpg",
    titulo: "Microesferas de Alta Concentración de O₂",
    descripcion:
      "Composición cosmética con microesferas de alta concentración de oxígeno y su método patentado de fabricación.",
  },
  {
    imagen: "/sitio/historia/cert-03.jpg",
    titulo: "Extracto Fermentado y Agua Oxigenada",
    descripcion:
      "Composición cosmética hidratante formulada con extracto fermentado y agua enriquecida con oxígeno puro.",
  },
  {
    imagen: "/sitio/historia/cert-04.jpg",
    titulo: "Mascarilla de Oxígeno para Tratamiento Cutáneo",
    descripcion:
      "Patente oficial de mascarilla de oxígeno diseñada para tratamientos dermatológicos y recuperación post-procedimiento.",
  },
  {
    imagen: "/sitio/historia/cert-05.jpg",
    titulo: "Sistema de Mezcla y Dosificación Cosmética",
    descripcion:
      "Dispositivo patentado de mezcla y dispensación precisa de soluciones dermocosméticas clínicas.",
  },
  {
    imagen: "/sitio/historia/cert-06.jpg",
    titulo: "Certificación Internacional ISO 22716",
    descripcion:
      "Excelencia en buenas prácticas de manufactura cosmética (GMP) y estrictos estándares internacionales de control de calidad.",
  },
];

export default async function NosotrosPage() {
  const { config, secciones } = await obtenerDatosBaseStorefront();
  const seccionNosotros = secciones.find((s) => s.clave === "nosotros");

  // Respeta el interruptor ON/OFF del panel administrativo ("Partes de mi Página")
  if (seccionNosotros && !seccionNosotros.habilitada) {
    notFound();
  }

  const cfg = (seccionNosotros?.configuracionJson ?? {}) as {
    imagenPrincipal?: string | null;
    certificaciones?: string[];
    logosPartners?: LogoPartner[];
    fotosClinica?: string[];
  };

  const whatsappHref = construirEnlaceWhatsAppSeguro(
    config.whatsapp.numero,
    "Hola, conocí la historia de OxygenCeuticals y deseo recibir asesoría sobre los productos originales disponibles en Ecuador."
  );

  const imagenHero = cfg.imagenPrincipal || "/sitio/historia/brandstory-hero.jpg";
  const logosPartners: LogoPartner[] =
    Array.isArray(cfg.logosPartners) && cfg.logosPartners.length > 0
      ? cfg.logosPartners
      : [
          { nombre: "Clínica Aliada 01", url: "/sitio/clinicas/logos/partner-01.png" },
          { nombre: "Clínica Aliada 02", url: "/sitio/clinicas/logos/partner-02.jpg" },
          { nombre: "Clínica Aliada 03", url: "/sitio/clinicas/logos/partner-03.png" },
          { nombre: "Clínica Aliada 04", url: "/sitio/clinicas/logos/partner-04.jpg" },
          { nombre: "Clínica Aliada 05", url: "/sitio/clinicas/logos/partner-05.png" },
          { nombre: "Clínica Aliada 06", url: "/sitio/clinicas/logos/partner-06.png" },
          { nombre: "Clínica Aliada 07", url: "/sitio/clinicas/logos/partner-07.png" },
          { nombre: "Clínica Aliada 08", url: "/sitio/clinicas/logos/partner-08.jpg" },
          { nombre: "000 Clinic", url: "/sitio/clinicas/logos/partner-09.png" },
          { nombre: "Bailor Clinic", url: "/sitio/clinicas/logos/partner-10.png" },
          { nombre: "Bello Clinic", url: "/sitio/clinicas/logos/partner-11.png" },
          { nombre: "DA Clinic", url: "/sitio/clinicas/logos/partner-12.png" },
        ];

  return (
    <div className="bg-white">
      <SectionViewTracker seccion="Nosotros (Historia de la Marca)" />

      {/* 1. Hero — Historia de la Marca (copia fiel traducida de /pages/brand-story) */}
      <section className="relative overflow-hidden bg-[#1e3a57] text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imagenHero}
          alt="OxygenCeuticals — Historia de la Marca"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="max-w-3xl space-y-5">
            <span className="inline-block rounded-full border border-white/30 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] backdrop-blur-xs">
              Historia de la Marca · Origen Corea del Sur
            </span>
            <h1 className="font-serif text-3xl font-semibold leading-tight sm:text-5xl">
              Dermocosmética Basada en Oxígeno Respaldada por la Ciencia
            </h1>
            <p className="text-base leading-relaxed text-white/90 sm:text-lg">
              Marca profesional coreana especializada en el cuidado post-procedimiento, ahora con
              acceso y asesoría directa para clientes en Ecuador.
            </p>

            {/* Ecuación original: Pure O2 (Oxygen) + Cosmetic + Pharmaceutical (Ceuticals) */}
            <div className="grid max-w-xl grid-cols-1 gap-4 pt-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/25 bg-white/10 p-5 backdrop-blur-xs">
                <p className="text-xs font-semibold uppercase tracking-widest text-sky-200">
                  Oxígeno Puro (O₂)
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold">Oxygen</p>
                <p className="mt-1.5 text-xs leading-relaxed text-white/85">
                  Oxígeno puro de grado clínico que revitaliza la respiración celular cutánea.
                </p>
              </div>
              <div className="rounded-xl border border-white/25 bg-white/10 p-5 backdrop-blur-xs">
                <p className="text-xs font-semibold uppercase tracking-widest text-sky-200">
                  Cosmética + Farmacéutica
                </p>
                <p className="mt-1 font-serif text-2xl font-semibold">Ceuticals</p>
                <p className="mt-1.5 text-xs leading-relaxed text-white/85">
                  Fórmulas dermocosméticas de alta eficacia desarrolladas junto a especialistas.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Identidad de Marca — "Breathe Life Into Your Skin" */}
      <section className="px-4 py-16 sm:px-6 sm:py-20">
        <ScrollFadeIn className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div className="space-y-5">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-oxy-blue">
              Identidad de Marca
            </span>
            <h2 className="font-serif text-3xl font-semibold text-oxy-title sm:text-4xl">
              “Breathe Life Into Your Skin”
            </h2>
            <p className="text-sm font-semibold uppercase tracking-wide text-oxy-blue">
              Da vida a tu piel · Sistema de solución post-tratamiento
            </p>
            <p className="text-base leading-relaxed text-oxy-body">
              OxygenCeuticals combina los beneficios bioquímicos del oxígeno puro con la
              dermocosmética avanzada para ofrecer soluciones especializadas a pieles sensibilizadas
              después de procedimientos dermatológicos y estéticos.
            </p>
            <p className="text-base leading-relaxed text-oxy-body">
              Nuestras líneas basadas en oxígeno están personalizadas para cada necesidad cutánea y
              se utilizan tanto en protocolos profesionales de clínica como en el cuidado diario en
              casa.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-oxy-border bg-oxy-ice">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/sitio/historia/about-breathe.jpg"
              alt="Breathe Life Into Your Skin — OxygenCeuticals"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </ScrollFadeIn>
      </section>

      {/* 3. Cuidado Especializado Post-Procedimiento */}
      <section className="bg-oxy-ice px-4 py-16 sm:px-6 sm:py-20">
        <ScrollFadeIn className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div className="order-2 overflow-hidden rounded-2xl border border-oxy-border bg-white lg:order-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/sitio/clinicas/flagship-principal.png"
              alt="Cuidado Especializado Post-Procedimiento OxygenCeuticals"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>

          <div className="order-1 space-y-5 lg:order-2">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-oxy-blue">
              Especialistas en Post-Procedimiento
            </span>
            <h2 className="font-serif text-3xl font-semibold text-oxy-title">
              Cuidado Especializado Post-Procedimiento
            </h2>
            <p className="text-base leading-relaxed text-oxy-body">
              El programa post-tratamiento de OxygenCeuticals ayuda a calmar, enfriar y regenerar la
              piel tras diversos procedimientos estéticos y dermatológicos (láser, peelings,
              microagujas y tratamientos faciales clínicos).
            </p>
            <p className="text-base leading-relaxed text-oxy-body">
              Aprovechamos la energía del oxígeno puro para impulsar una respiración cutánea
              saludable, logrando una piel visiblemente revitalizada, equilibrada y luminosa.
            </p>
            <div className="pt-2">
              <Link
                href="/productos?necesidad=post-procedimiento"
                className="inline-flex items-center gap-2 rounded-[25px] bg-oxy-blue px-7 py-2.5 text-sm font-medium text-white transition hover:bg-oxy-blue-dark"
              >
                <span>Ver productos Post-Procedimiento</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </ScrollFadeIn>
      </section>

      {/* 4. Ciencia OxygenCeuticals: 3 Pilares del Oxígeno Puro en Dermatología */}
      <section className="px-4 py-16 sm:px-6 sm:py-20">
        <ScrollFadeIn className="mx-auto max-w-6xl space-y-12">
          <div className="mx-auto max-w-2xl text-center space-y-3">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-oxy-blue">
              Ciencia OxygenCeuticals
            </span>
            <h2 className="font-serif text-3xl font-semibold text-oxy-title sm:text-4xl">
              Oxígeno Puro en Dermatología
            </h2>
            <p className="text-sm leading-relaxed text-oxy-body sm:text-base">
              Tres mecanismos clínicos mediante los cuales el oxígeno puro transforma la salud y
              resiliencia de la piel.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {PILARES_CIENCIA.map((pilar) => {
              const Icono = pilar.icono;
              return (
                <article
                  key={pilar.titulo}
                  className="overflow-hidden rounded-2xl border border-oxy-border bg-white shadow-xs transition hover:shadow-md"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pilar.imagen}
                    alt={pilar.titulo}
                    className="aspect-[4/3] w-full object-cover bg-oxy-surface"
                  />
                  <div className="space-y-3 p-6">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-oxy-ice text-oxy-blue">
                      <Icono className="h-5 w-5" />
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-oxy-title">
                      {pilar.titulo}
                    </h3>
                    <p className="text-sm leading-relaxed text-oxy-body">{pilar.descripcion}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </ScrollFadeIn>
      </section>

      {/* 5. Agua Marina Profunda Oxigenada + Solución Única CEUTISOME */}
      <section className="bg-oxy-ice px-4 py-16 sm:px-6 sm:py-20">
        <ScrollFadeIn className="mx-auto grid max-w-6xl gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-oxy-border bg-white p-8 sm:p-10 space-y-4">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-oxy-blue">
              Agua Infundida con Oxígeno Puro
            </span>
            <h3 className="font-serif text-2xl font-semibold text-oxy-title">
              Mecanismos efectivos de O₂ con agua marina profunda
            </h3>
            <p className="text-sm leading-relaxed text-oxy-body sm:text-base">
              Todos los productos contienen la solución de oxígeno más pura y estable inspirada en
              la naturaleza. Está formulada con agua marina profunda rica en minerales y sales
              concentradas con un alto nivel de oxígeno disuelto, brindando rápida absorción,
              retención de hidratación y fortalecimiento de la inmunidad cutánea.
            </p>
          </div>

          <div className="rounded-2xl border border-oxy-border bg-[#244466] p-8 sm:p-10 text-white space-y-4">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-sky-200">
              Solución Única de OxygenCeuticals
            </span>
            <h3 className="font-serif text-2xl font-semibold">
              Ampollas Personalizadas con CEUTISOME
            </h3>
            <p className="text-sm leading-relaxed text-white/90 sm:text-base">
              Ampollas dermocosméticas personalizadas formuladas con el ingrediente portador de
              oxígeno altamente concentrado <strong>CEUTISOME</strong>, combinado con activos
              clínicos específicos para tratar cada preocupación de la piel con máxima tolerancia.
            </p>
            <div className="pt-2">
              <Link
                href="/productos?linea=ceutisome"
                className="inline-flex items-center gap-2 rounded-[25px] border border-white/60 px-6 py-2 text-xs font-medium text-white transition hover:bg-white hover:text-oxy-blue"
              >
                <span>Explorar Línea Ceutisome</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </ScrollFadeIn>
      </section>

      {/* 6. Tecnología, Patentes y Certificación ISO 22716 */}
      <section className="px-4 py-16 sm:px-6 sm:py-20">
        <ScrollFadeIn className="mx-auto max-w-6xl space-y-12">
          <div className="mx-auto max-w-3xl text-center space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-oxy-blue">
              <Award className="h-4 w-4" />
              <span>Tecnología y Certificaciones Oficiales</span>
            </span>
            <h2 className="font-serif text-3xl font-semibold text-oxy-title sm:text-4xl">
              Innovación Respaldada por Patentes e ISO 22716
            </h2>
            <p className="text-sm leading-relaxed text-oxy-body sm:text-base">
              OxygenCeuticals desarrolla sus fórmulas combinando la vitalidad del oxígeno con
              investigación continua, patentes registradas y estrictas certificaciones
              internacionales de manufactura y control de calidad.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CERTIFICACIONES_ORIGINALES.map((cert) => (
              <div
                key={cert.titulo}
                className="flex flex-col overflow-hidden rounded-xl border border-oxy-border bg-white p-5 transition hover:border-oxy-blue/40 hover:shadow-xs"
              >
                <div className="mb-4 flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-oxy-ice/60 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cert.imagen}
                    alt={cert.titulo}
                    className="h-full w-full object-contain"
                  />
                </div>
                <h3 className="text-base font-bold text-oxy-title">{cert.titulo}</h3>
                <p className="mt-2 text-xs leading-relaxed text-oxy-body sm:text-sm">
                  {cert.descripcion}
                </p>
              </div>
            ))}
          </div>
        </ScrollFadeIn>
      </section>

      {/* 7. Clínicas Dermatológicas Aliadas */}
      <section className="border-t border-oxy-border bg-oxy-ice/60 px-4 py-14 sm:px-6">
        <ScrollFadeIn className="mx-auto max-w-6xl space-y-8 text-center">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-oxy-blue">
              Respaldo Clínico Internacional
            </span>
            <h2 className="font-serif text-2xl font-semibold text-oxy-title sm:text-3xl">
              Elegida por Clínicas Dermatológicas y Estéticas en Corea y el Mundo
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
            {logosPartners.map((partner) => (
              <div
                key={partner.url}
                className="oxy-partner-tile flex h-20 items-center justify-center rounded-xl border border-oxy-border bg-white px-4 py-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={partner.url}
                  alt={partner.nombre}
                  className="max-h-12 max-w-full object-contain opacity-85 transition hover:opacity-100"
                />
              </div>
            ))}
          </div>
        </ScrollFadeIn>
      </section>

      {/* 8. Puente hacia Ecuador (WhatsApp directo) */}
      <section className="bg-gradient-to-r from-[#28486b] via-oxy-blue to-[#3d6d9c] px-4 py-16 text-white sm:px-6">
        <ScrollFadeIn className="mx-auto max-w-3xl text-center space-y-5">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-200">
            Acceso Oficial en Ecuador
          </span>
          <h2 className="font-serif text-2xl font-semibold sm:text-3xl">
            ¿Deseas asesoría sobre estos productos en Ecuador?
          </h2>
          <p className="text-sm leading-relaxed text-white/90 sm:text-base">
            Te orientamos de forma directa para elegir la línea original de OxygenCeuticals más
            adecuada para tu piel y coordinar tu pedido a cualquier ciudad del Ecuador.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-[25px] bg-white px-7 py-3 text-sm font-semibold text-oxy-blue transition hover:bg-oxy-ice"
            >
              <MessageCircle className="h-4 w-4 text-whatsapp" />
              <span>Hablar por WhatsApp</span>
            </a>
            <Link
              href="/productos"
              className="inline-flex items-center gap-2 rounded-[25px] border border-white/70 px-7 py-3 text-sm font-medium text-white transition hover:bg-white/10"
            >
              <span>Explorar Catálogo</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </ScrollFadeIn>
      </section>
    </div>
  );
}
