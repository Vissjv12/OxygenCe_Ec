import { listarSeccionesConElementos } from "@/modules/sections/application/sections-service";
import { SectionsManager } from "@/modules/sections/presentation/SectionsManager";

export const dynamic = "force-dynamic";

export default async function AdminSeccionesPage() {
  const secciones = await listarSeccionesConElementos();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold tracking-tight text-oxy-title sm:text-3xl">
          Partes de mi Página
        </h1>
        <p className="mt-1.5 text-sm sm:text-base text-oxy-body">
          Enciende o apaga cada bloque con un clic, cambia su orden y personaliza contenidos como{" "}
          <strong className="text-violet-700">Tratamientos — Oxygen Ecuador</strong> viendo el
          resultado en vivo.
        </p>
      </div>

      <SectionsManager secciones={secciones} />
    </div>
  );
}
