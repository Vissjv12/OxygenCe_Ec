import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { obtenerSesionAdminActual } from "@/modules/auth/application/session-service";
import { LoginForm } from "@/modules/auth/presentation/LoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Acceso al Panel",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const sesion = await obtenerSesionAdminActual();
  if (sesion) {
    redirect("/admin");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-oxy-ice px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-oxy-blue text-sm font-bold text-white shadow-sm">
            O₂
          </div>
          <h1 className="text-2xl font-bold text-oxy-title">Panel de Administración</h1>
          <p className="text-sm text-oxy-body">
            OxygenCeuticals Ecuador · Acceso privado para gestionar tu catálogo y WhatsApp
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm">
          <LoginForm />
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-oxy-blue hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Volver a la página principal</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
