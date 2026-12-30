import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Lock, Mail, MessageCircle, ShieldCheck } from "lucide-react";
import {
  construirEnlaceWhatsAppSeguro,
  obtenerDatosBaseStorefront,
} from "@/modules/storefront/application/storefront-service";
import { SectionViewTracker } from "@/modules/storefront/presentation/SectionViewTracker";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Política de Privacidad y Protección de Datos (LOPDP Ecuador)",
  description:
    "Conoce cómo protegemos tu privacidad, nuestras medidas de seguridad y tus derechos ARCO+ conforme a la Ley Orgánica de Protección de Datos Personales del Ecuador (LOPDP).",
};

export default async function PrivacidadPage() {
  const { config } = await obtenerDatosBaseStorefront();
  const whatsappDerechosHref = construirEnlaceWhatsAppSeguro(
    config.whatsapp.numero,
    "Hola, deseo ejercer una consulta o derecho relacionado con la protección de datos personales (LOPDP) en OxygenCeuticals Ecuador."
  );

  return (
    <div className="bg-white">
      <SectionViewTracker seccion="Política de Privacidad (LOPDP)" />

      {/* Encabezado */}
      <section className="border-b border-oxy-border bg-oxy-ice px-4 py-14 sm:px-6">
        <div className="mx-auto max-w-4xl space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-oxy-blue hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Volver al inicio</span>
          </Link>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-oxy-blue">
            <ShieldCheck className="h-4 w-4" />
            <span>Cumplimiento LOPDP · República del Ecuador</span>
          </div>
          <h1 className="font-serif text-3xl font-semibold text-oxy-title sm:text-4xl">
            Política de Privacidad y Protección de Datos Personales
          </h1>
          <p className="text-sm text-oxy-body sm:text-base">
            En <strong>OxygenCeuticals Ecuador</strong> respetamos tu privacidad y aplicamos los
            principios de licitud, transparencia, minimización y seguridad establecidos en la{" "}
            <strong>
              Ley Orgánica de Protección de Datos Personales del Ecuador (LOPDP, R.O. Suplemento
              459)
            </strong>
            .
          </p>
        </div>
      </section>

      {/* Contenido legal claro y estructurado */}
      <section className="mx-auto max-w-4xl space-y-10 px-4 py-14 text-sm leading-relaxed text-oxy-body sm:px-6 sm:text-base">
        <article className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-oxy-title sm:text-2xl">
            1. Responsable del Tratamiento
          </h2>
          <p>
            El responsable del tratamiento de los datos que decidas compartir voluntariamente por
            nuestros canales oficiales es <strong>OxygenCeuticals Ecuador</strong>
            {config.redesContacto.ubicacion ? ` (${config.redesContacto.ubicacion})` : ""}.
          </p>
          <ul className="list-disc space-y-1.5 pl-6">
            {config.redesContacto.correo && (
              <li>
                <strong>Correo de contacto y derechos LOPDP:</strong>{" "}
                <a
                  href={`mailto:${config.redesContacto.correo}`}
                  className="text-oxy-blue hover:underline"
                >
                  {config.redesContacto.correo}
                </a>
              </li>
            )}
            {config.whatsapp.numero && (
              <li>
                <strong>Canal oficial de atención WhatsApp:</strong> {config.whatsapp.numero}
              </li>
            )}
          </ul>
        </article>

        <article className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-oxy-title sm:text-2xl">
            2. Principio de Minimización: Qué Datos Recopilamos (y Cuáles NO)
          </h2>
          <p>
            Este sitio web está diseñado bajo el principio de <strong>privacidad desde el diseño</strong>:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <strong>Navegación libre sin registro ni pagos en línea:</strong> no solicitamos crear
              cuentas de cliente, ni almacenamos tarjetas de crédito, contraseñas de compradores ni
              direcciones de facturación dentro del sitio web.
            </li>
            <li>
              <strong>Sin cookies publicitarias ni rastreadores de terceros:</strong> no utilizamos
              píxeles de seguimiento comercial ni cookies de perfilado. Únicamente guardamos en tu
              propio navegador tus preferencias de accesibilidad (modo oscuro, tamaño de letra o
              contraste) mediante almacenamiento local.
            </li>
            <li>
              <strong>Consulta de Piel (Quiz):</strong> el nombre y las respuestas que ingresas en el
              cuestionario se utilizan en tiempo real únicamente para calcular tu recomendación de
              productos y preparar tu mensaje opcional hacia WhatsApp. No creamos bases de datos con
              tu identidad personal a partir del Quiz.
            </li>
            <li>
              <strong>Estadísticas anónimas agregadas:</strong> medimos únicamente conteos anónimos
              de vistas de productos, secciones visitadas y clics en botones de WhatsApp para
              mejorar el catálogo, sin asociarlos a tu identidad.
            </li>
            <li>
              <strong>Contacto voluntario por WhatsApp:</strong> cuando decides escribirnos por
              WhatsApp, los datos que nos proporciones voluntariamente (como tu nombre, ciudad o
              necesidad de piel) se utilizan exclusivamente para brindarte asesoría dermocosmética y
              coordinar tu pedido o consulta en Ecuador.
            </li>
          </ul>
        </article>

        <article className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-oxy-title sm:text-2xl">
            3. Medidas Técnicas y Organizativas de Seguridad
          </h2>
          <div className="rounded-2xl border border-oxy-border bg-oxy-ice/50 p-6 space-y-2.5">
            <div className="flex items-center gap-2 font-semibold text-oxy-title">
              <Lock className="h-4 w-4 text-oxy-blue" />
              <span>Seguridad de la Información</span>
            </div>
            <ul className="list-disc space-y-1.5 pl-5 text-sm">
              <li>Cifrado de comunicaciones en tránsito mediante HTTPS / TLS verificado.</li>
              <li>
                Cifrado autenticado en reposo (AES-256-GCM) y funciones criptográficas seguras
                (scrypt) para proteger credenciales administrativas y datos sensibles.
              </li>
              <li>
                Cabeceras estrictas contra inyección de scripts (CSP), clickjacking y solicitudes
                falsificadas (CSRF), además de auditoría de accesos administrativos.
              </li>
            </ul>
          </div>
        </article>

        <article className="space-y-3">
          <h2 className="font-serif text-xl font-semibold text-oxy-title sm:text-2xl">
            4. Tus Derechos como Titular (Derechos ARCO+ — LOPDP Ecuador)
          </h2>
          <p>
            Conforme a la LOPDP, en cualquier momento puedes solicitar de manera gratuita:
          </p>
          <ul className="list-disc space-y-1.5 pl-6">
            <li>
              <strong>Acceso:</strong> conocer si tratamos datos personales tuyos y con qué finalidad.
            </li>
            <li>
              <strong>Rectificación y Actualización:</strong> corregir datos inexactos o desactualizados.
            </li>
            <li>
              <strong>Eliminación:</strong> solicitar la supresión de tus datos cuando ya no sean
              necesarios o retires tu consentimiento.
            </li>
            <li>
              <strong>Oposición y Suspensión:</strong> oponerte al tratamiento para fines específicos.
            </li>
            <li>
              <strong>Portabilidad y Revocatoria:</strong> recibir tus datos en formato interoperable
              o revocar tu consentimiento en cualquier momento.
            </li>
          </ul>
        </article>

        <article className="rounded-2xl border border-oxy-blue/20 bg-oxy-ice p-6 sm:p-8 space-y-4">
          <h2 className="font-serif text-xl font-semibold text-oxy-title">
            ¿Cómo ejercer tus derechos o resolver una duda de privacidad?
          </h2>
          <p className="text-sm text-oxy-body">
            Atendemos cualquier solicitud dentro de los plazos previstos por la LOPDP del Ecuador a
            través de nuestros canales directos:
          </p>
          <div className="flex flex-wrap gap-3">
            {config.redesContacto.correo && (
              <a
                href={`mailto:${config.redesContacto.correo}?subject=Solicitud%20LOPDP%20OxygenCeuticals%20Ecuador`}
                className="inline-flex items-center gap-2 rounded-[25px] bg-oxy-blue px-6 py-2.5 text-sm font-medium text-white transition hover:bg-oxy-blue-dark"
              >
                <Mail className="h-4 w-4" />
                <span>Escribir por correo</span>
              </a>
            )}
            <a
              href={whatsappDerechosHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-[25px] border border-oxy-blue bg-white px-6 py-2.5 text-sm font-medium text-oxy-blue transition hover:bg-oxy-ice"
            >
              <MessageCircle className="h-4 w-4 text-whatsapp" />
              <span>Contactar por WhatsApp</span>
            </a>
          </div>
        </article>
      </section>
    </div>
  );
}
