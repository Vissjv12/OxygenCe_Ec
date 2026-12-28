import { listarSeccionesConElementos } from "@/modules/sections/application/sections-service";
import { SectionsManager } from "@/modules/sections/presentation/SectionsManager";

export const dynamic = "force-dynamic";

export default async function AdminSeccionesPage() {
  const secciones = await listarSeccionesConElementos();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-oxy-title">Partes de mi Página</h1>
        <p className="mt-1 text-sm text-oxy-body">
          Enciende o apaga cada bloque con un clic, cambia su orden y personaliza contenidos como
          <strong> Tratamientos — Oxygen Ecuador</strong> con sus fotos, descripción y botón.
        </p>
      </div>

      <SectionsManager secciones={secciones} />
    </div>
  );
}
