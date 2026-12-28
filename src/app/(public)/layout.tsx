import {
  construirEnlaceWhatsAppSeguro,
  obtenerDatosBaseStorefront,
} from "@/modules/storefront/application/storefront-service";
import { FloatingWhatsAppButton } from "@/modules/storefront/presentation/FloatingWhatsAppButton";
import { StorefrontFooter } from "@/modules/storefront/presentation/StorefrontFooter";
import { StorefrontHeader } from "@/modules/storefront/presentation/StorefrontHeader";

export default async function PublicStorefrontLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { config, seccionesActivasPorClave, taxonomias } = await obtenerDatosBaseStorefront();

  const whatsappGeneralHref = construirEnlaceWhatsAppSeguro(
    config.whatsapp.numero,
    "Hola, quisiera recibir asesoría sobre los productos de OxygenCeuticals disponibles en Ecuador."
  );

  return (
    <div className="flex min-h-screen flex-col bg-white text-oxy-title">
      <StorefrontHeader
        config={config}
        taxonomias={taxonomias}
        seccionesActivas={seccionesActivasPorClave}
        whatsappGeneralHref={whatsappGeneralHref}
      />

      <main className="flex-1">{children}</main>

      <StorefrontFooter config={config} whatsappGeneralHref={whatsappGeneralHref} />

      <FloatingWhatsAppButton
        visible={config.whatsapp.botonFlotante}
        href={whatsappGeneralHref}
      />
    </div>
  );
}
