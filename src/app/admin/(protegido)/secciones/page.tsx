import { LayoutGrid } from "lucide-react";

export default function AdminSeccionesPlaceholderPage() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-oxy-ice text-oxy-blue">
        <LayoutGrid className="h-6 w-6" />
      </div>
      <h1 className="text-xl font-bold text-oxy-title">Partes de mi Página</h1>
      <p className="mx-auto max-w-md text-sm text-oxy-body">
        Aquí encenderás o apagarás cada bloque de tu página (incluyendo Tratamientos — Oxygen
        Ecuador) con interruptores visuales (siguiente fase: Fase 2).
      </p>
    </div>
  );
}
