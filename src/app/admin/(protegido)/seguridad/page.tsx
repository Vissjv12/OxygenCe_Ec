import { KeyRound, ShieldCheck, Smartphone } from "lucide-react";
import { obtenerPanelSeguridadAdmin } from "@/modules/auth/application/session-service";
import { ActiveSessionsPanel } from "@/modules/auth/presentation/ActiveSessionsPanel";
import { ChangePasswordForm } from "@/modules/auth/presentation/ChangePasswordForm";
import { ProductAuditHistoryPanel } from "@/modules/auth/presentation/ProductAuditHistoryPanel";

export const dynamic = "force-dynamic";

export default async function AdminSeguridadPage() {
  const { sesionActualId, sesionesActivas, eventosRecientes, cambiosProductos } =
    await obtenerPanelSeguridadAdmin();

  return (
    <div className="grid items-start gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-oxy-title sm:text-3xl">
            Mi Contraseña y Seguridad
          </h1>
          <p className="mt-1 text-sm sm:text-base text-oxy-body">
            Administra tu acceso privado, revisa dispositivos conectados y mantén protegida tu
            cuenta.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
          <div className="flex items-center gap-2 border-b border-stone-100 bg-stone-50/90 px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-oxy-blue">
            <KeyRound className="h-4 w-4" />
            <span>Cambiar Contraseña de Acceso</span>
          </div>
          <div className="p-6 space-y-4">
            <p className="rounded-xl border border-sky-100 bg-oxy-ice/60 px-4 py-2.5 text-xs leading-relaxed text-oxy-body">
              Usa al menos <strong>12 caracteres</strong> combinando mayúsculas, minúsculas y
              números.
            </p>
            <ChangePasswordForm />
          </div>
        </div>

        <ActiveSessionsPanel
          sesionActualId={sesionActualId}
          sesionesActivas={sesionesActivas}
          eventosRecientes={eventosRecientes}
        />

        <ProductAuditHistoryPanel cambios={cambiosProductos} />
      </div>

      <div className="space-y-5 lg:sticky lg:top-8 lg:col-span-5">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-emerald-600">
            <ShieldCheck className="h-5 w-5" />
            <p className="text-xs font-bold uppercase tracking-[0.14em]">
              Protección Activa de tu Panel
            </p>
          </div>
          <ul className="space-y-3 text-sm leading-relaxed text-oxy-body">
            <li>• Bloqueo automático de 15 minutos si alguien falla 5 veces seguidas.</li>
            <li>• Cierre automático tras 60 minutos de inactividad para proteger tus datos.</li>
            <li>• Contraseñas y datos sensibles protegidos con cifrado de grado bancario.</li>
            <li>• Al cambiar tu contraseña, cualquier otra sesión abierta se cierra al instante.</li>
            <li>• Cada cambio de precio o edición de producto queda registrado con fecha e IP.</li>
            <li>• Ningún buscador como Google puede indexar ni mostrar tu panel privado.</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-sky-200 bg-oxy-ice/60 p-6 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-oxy-blue">
              <Smartphone className="h-5 w-5" />
              <p className="text-xs font-bold uppercase tracking-[0.14em]">
                Verificación en Dos Pasos (2FA)
              </p>
            </div>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-oxy-blue">
              Preparado
            </span>
          </div>
          <p className="text-xs leading-relaxed text-oxy-body">
            La base criptográfica está lista para activar el acceso con{" "}
            <strong>Google Authenticator</strong> o <strong>Microsoft Authenticator</strong> + 8
            códigos de respaldo cuando decidas habilitarlo.
          </p>
        </div>
      </div>
    </div>
  );
}
