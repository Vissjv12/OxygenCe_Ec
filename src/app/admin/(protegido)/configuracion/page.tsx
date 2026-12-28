import { obtenerConfiguracionGlobal } from "@/modules/settings/application/settings-service";
import { ContactSettingsForm } from "@/modules/settings/presentation/ContactSettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminConfiguracionPage() {
  const { redesContacto } = await obtenerConfiguracionGlobal();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-oxy-title">Mis Redes Sociales y Contacto</h1>
        <p className="mt-1 text-sm text-oxy-body">
          Todos los iconos, el aviso superior y el pie de página apuntarán a tus canales oficiales
          en Ecuador.
        </p>
      </div>

      <ContactSettingsForm inicial={redesContacto} />
    </div>
  );
}
