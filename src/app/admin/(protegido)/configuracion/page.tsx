import { Globe } from "lucide-react";

export default function AdminConfiguracionPlaceholderPage() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-oxy-ice text-oxy-blue">
        <Globe className="h-6 w-6" />
      </div>
      <h1 className="text-xl font-bold text-oxy-title">Mis Redes y Contacto</h1>
      <p className="mx-auto max-w-md text-sm text-oxy-body">
        Aquí actualizarás tu aviso superior, iconos de Instagram/TikTok/Facebook y datos de contacto
        en Ecuador (siguiente fase: Fase 2).
      </p>
    </div>
  );
}
