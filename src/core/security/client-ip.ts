import { headers } from "next/headers";

export interface ContextoPeticion {
  direccionIp: string;
  agenteUsuario: string;
}

export async function obtenerContextoPeticion(): Promise<ContextoPeticion> {
  const cabeceras = await headers();
  const forwarded = cabeceras.get("x-forwarded-for");
  const realIp = cabeceras.get("x-real-ip");
  const primeraIp = forwarded ? forwarded.split(",")[0]?.trim() : undefined;

  return {
    direccionIp: primeraIp || realIp || "desconocida",
    agenteUsuario: (cabeceras.get("user-agent") ?? "desconocido").slice(0, 300),
  };
}
