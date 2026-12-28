import type { Metadata } from "next";
import { sql } from "drizzle-orm";
import { obtenerDb } from "@/core/db";
import { imagenesProducto, productos, seccionesSitio } from "@/core/db/schema";
import { requerirSesionAdmin } from "@/modules/auth/application/session-service";
import { AdminShellNav } from "@/modules/auth/presentation/AdminShellNav";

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
  const db = obtenerDb();

  const [resProd, resFotos, resSec] = await Promise.all([
    db
      .select({
        total: sql<number>`count(*)::int`,
        agotadosOOcultos: sql<number>`count(*) filter (where ${productos.activo} = false or ${productos.estadoStock} <> 'disponible')::int`,
      })
      .from(productos),
    db
      .select({
        conFoto: sql<number>`count(distinct ${imagenesProducto.productoId})::int`,
      })
      .from(imagenesProducto),
    db
      .select({
        activas: sql<number>`count(*) filter (where ${seccionesSitio.habilitada} = true)::int`,
      })
      .from(seccionesSitio),
  ]);

  const totalProductos = resProd[0]?.total ?? 0;
  const sinFoto = Math.max(0, totalProductos - (resFotos[0]?.conFoto ?? 0));
  const alertasCatalogo = Math.max(sinFoto, resProd[0]?.agotadosOOcultos ?? 0);

  return (
    <div className="min-h-screen bg-oxy-canvas text-oxy-title lg:flex">
      <AdminShellNav
        nombreUsuario={sesion.nombre}
        correoUsuario={sesion.correo}
        conteos={{
          totalProductos,
          seccionesActivas: resSec[0]?.activas ?? 0,
          alertasCatalogo,
        }}
      />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div className="w-full max-w-[1600px] mx-auto">{children}</div>
      </main>
    </div>
  );
}
