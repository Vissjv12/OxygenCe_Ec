import type { Metadata } from "next";
import { requerirSesionAdmin } from "@/modules/auth/application/session-service";
import { AdminSidebar } from "@/modules/auth/presentation/AdminSidebar";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panel de Administración",
  robots: { index: false, follow: false },
};

export default async function AdminProtegidoLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const sesion = await requerirSesionAdmin();

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <AdminSidebar nombreUsuario={sesion.nombre} />
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
