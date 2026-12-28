import { Shield } from "lucide-react";
import { ChangePasswordForm } from "@/modules/auth/presentation/ChangePasswordForm";

export default function AdminSeguridadPage() {
  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-oxy-title">Mi Contraseña y Seguridad</h1>
        <p className="mt-1 text-sm text-oxy-body">
          Cambia tu contraseña cuando lo necesites. Al cambiarla, se cerrarán automáticamente otras
          sesiones abiertas por seguridad.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-oxy-blue">
          <Shield className="h-5 w-5" />
          <h2 className="text-base font-bold text-oxy-title">Actualizar contraseña de acceso</h2>
        </div>
        <ChangePasswordForm />
      </div>
    </div>
  );
}
