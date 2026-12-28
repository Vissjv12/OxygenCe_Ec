import type { EntradaAuditoria, IAuditLogger } from "@/core/contracts";
import { obtenerDb, type TransaccionBD } from "@/core/db";
import { registrosAuditoria } from "@/core/db/schema";

/**
 * Registro inmutable de eventos de seguridad y cambios del Dashboard (MITRE T1565.001).
 * Acepta una transacción ACID opcional para garantizar atomicidad con la operación principal.
 */
export class RegistradorAuditoriaDrizzle implements IAuditLogger {
  async registrar(entrada: EntradaAuditoria, tx?: TransaccionBD): Promise<void> {
    const ejecutor = tx ?? obtenerDb();
    await ejecutor.insert(registrosAuditoria).values({
      usuarioId: entrada.usuarioId ?? null,
      accion: entrada.accion,
      tipoEntidad: entrada.tipoEntidad,
      entidadId: entrada.entidadId ?? null,
      detalleJson: entrada.detalle ?? {},
      direccionIp: entrada.direccionIp ?? null,
    });
  }
}

export const registradorAuditoria = new RegistradorAuditoriaDrizzle();
