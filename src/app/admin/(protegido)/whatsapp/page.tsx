import { obtenerConfiguracionGlobal } from "@/modules/settings/application/settings-service";
import { WhatsAppSettingsForm } from "@/modules/settings/presentation/WhatsAppSettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminWhatsappPage() {
  const { whatsapp } = await obtenerConfiguracionGlobal();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold tracking-tight text-oxy-title sm:text-3xl">
          Mi WhatsApp de Ventas
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-oxy-body">
          Configura a qué número llegarán tus clientes y personaliza el mensaje que recibirás al
          hacer clic en cualquier producto.
        </p>
      </div>

      <WhatsAppSettingsForm inicial={whatsapp} />
    </div>
  );
}
