import { ShieldCheck } from "lucide-react";
import { ChangePasswordForm } from "@/modules/auth/presentation/ChangePasswordForm";

export const dynamic = "force-dynamic";

export default function AdminSeguridadPage() {
  return (
    <div className="grid items-start gap-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-oxy-title">
            Mi Contraseña y Seguridad
          </h1>
          <p className="text-xs text-oxy-body">
            Actualiza tu contraseña privada cuando lo desees.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-100 bg-slate-50/90 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-oxy-blue">
            Cambiar Contraseña de Acceso
          </div>
          <div className="p-5">
            <ChangePasswordForm />
          </div>
        </div>
      </div>

      <div className="lg:sticky lg:top-28 lg:col-span-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-oxy-blue">
            <ShieldCheck className="h-5 w-5" />
            <p className="text-[11px] font-bold uppercase tracking-[0.16em]">
              Protección Activa de tu Panel
            </p>
          </div>
          <ul className="space-y-2.5 text-xs leading-relaxed text-oxy-body">
            <li>• Tu acceso se bloquea automáticamente 15 minutos si alguien falla 5 veces.</li>
            <li>• Al cambiar tu contraseña, cualquier otra sesión abierta se cierra de inmediato.</li>
            <li>• Ningún buscador como Google puede indexar ni mostrar tu panel privado.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
