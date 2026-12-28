import type { Metadata } from "next";
import { requerirSesionAdmin } from "@/modules/auth/application/session-service";
import { AdminTopNav } from "@/modules/auth/presentation/AdminTopNav";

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
    <div className="min-h-screen bg-[#f6f8fb] text-oxy-title">
      <AdminTopNav nombreUsuario={sesion.nombre} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}
