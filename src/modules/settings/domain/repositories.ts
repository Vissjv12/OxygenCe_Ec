import type { TransaccionBD } from "@/core/db";
import type { EntradaConfiguracion } from "./entities";

/**
 * DIP: Contrato de persistencia para variables globales, WhatsApp e iconos redireccionados.
 */
export interface IRepositorioConfiguracion {
  obtenerTodas(): Promise<Map<string, string>>;
  guardarLote(entradas: EntradaConfiguracion[], tx?: TransaccionBD): Promise<void>;
}
