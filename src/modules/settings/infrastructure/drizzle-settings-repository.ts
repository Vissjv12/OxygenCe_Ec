import { obtenerDb, type TransaccionBD } from "@/core/db";
import { configuracionesSitio } from "@/core/db/schema";
import type { EntradaConfiguracion } from "../domain/entities";
import type { IRepositorioConfiguracion } from "../domain/repositories";

export class RepositorioConfiguracionDrizzle implements IRepositorioConfiguracion {
  async obtenerTodas(): Promise<Map<string, string>> {
    const db = obtenerDb();
    const filas = await db.select().from(configuracionesSitio);
    return new Map(filas.map((f) => [f.clave, f.valor]));
  }

  async guardarLote(entradas: EntradaConfiguracion[], tx?: TransaccionBD): Promise<void> {
    const db = tx ?? obtenerDb();
    const ahora = new Date();

    for (const entrada of entradas) {
      await db
        .insert(configuracionesSitio)
        .values({
          clave: entrada.clave,
          grupo: entrada.grupo,
          valor: entrada.valor,
          actualizadoEn: ahora,
        })
        .onConflictDoUpdate({
          target: configuracionesSitio.clave,
          set: {
            grupo: entrada.grupo,
            valor: entrada.valor,
            actualizadoEn: ahora,
          },
        });
    }
  }
}

export const repositorioConfiguracion = new RepositorioConfiguracionDrizzle();
