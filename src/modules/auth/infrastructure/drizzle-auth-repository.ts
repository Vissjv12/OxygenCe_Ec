import { and, desc, eq, gt, inArray, lt, ne } from "drizzle-orm";
import { obtenerDb, type TransaccionBD } from "@/core/db";
import { registrosAuditoria, sesionesAdmin, usuariosAdmin } from "@/core/db/schema";
import type {
  EventoCambioProductoResumen,
  EventoSeguridadResumen,
  SesionActivaResumen,
  SesionAdminActiva,
  UsuarioAdmin,
} from "../domain/entities";
import type { IRepositorioAuth, NuevaSesionDatos } from "../domain/repositories";

export class RepositorioAuthDrizzle implements IRepositorioAuth {
  async buscarUsuarioPorCorreo(correo: string, tx?: TransaccionBD): Promise<UsuarioAdmin | null> {
    const db = tx ?? obtenerDb();
    const [fila] = await db
      .select()
      .from(usuariosAdmin)
      .where(eq(usuariosAdmin.correo, correo.toLowerCase().trim()))
      .limit(1);

    return fila ?? null;
  }

  async buscarUsuarioPorId(id: string, tx?: TransaccionBD): Promise<UsuarioAdmin | null> {
    const db = tx ?? obtenerDb();
    const [fila] = await db
      .select()
      .from(usuariosAdmin)
      .where(eq(usuariosAdmin.id, id))
      .limit(1);

    return fila ?? null;
  }

  async registrarIntentoFallido(
    usuarioId: string,
    intentos: number,
    bloqueadoHasta: Date | null,
    tx?: TransaccionBD
  ): Promise<void> {
    const db = tx ?? obtenerDb();
    await db
      .update(usuariosAdmin)
      .set({
        intentosFallidos: intentos,
        bloqueadoHasta,
        actualizadoEn: new Date(),
      })
      .where(eq(usuariosAdmin.id, usuarioId));
  }

  async reiniciarIntentosFallidos(usuarioId: string, tx?: TransaccionBD): Promise<void> {
    const db = tx ?? obtenerDb();
    await db
      .update(usuariosAdmin)
      .set({
        intentosFallidos: 0,
        bloqueadoHasta: null,
        actualizadoEn: new Date(),
      })
      .where(eq(usuariosAdmin.id, usuarioId));
  }

  async actualizarContrasena(
    usuarioId: string,
    nuevoHash: string,
    tx?: TransaccionBD
  ): Promise<void> {
    const db = tx ?? obtenerDb();
    await db
      .update(usuariosAdmin)
      .set({
        contrasenaHash: nuevoHash,
        actualizadoEn: new Date(),
      })
      .where(eq(usuariosAdmin.id, usuarioId));
  }

  async crearSesion(datos: NuevaSesionDatos, tx?: TransaccionBD): Promise<string> {
    const db = tx ?? obtenerDb();
    const [creada] = await db
      .insert(sesionesAdmin)
      .values({
        usuarioId: datos.usuarioId,
        tokenHash: datos.tokenHash,
        direccionIp: datos.direccionIp,
        agenteUsuario: datos.agenteUsuario,
        ultimaActividadEn: new Date(),
        expiraEn: datos.expiraEn,
      })
      .returning({ id: sesionesAdmin.id });

    if (!creada) {
      throw new Error("No se pudo crear la sesión administrativa.");
    }
    return creada.id;
  }

  async buscarSesionActivaPorTokenHash(tokenHash: string): Promise<SesionAdminActiva | null> {
    const db = obtenerDb();
    const ahora = new Date();
    const [fila] = await db
      .select({
        sesionId: sesionesAdmin.id,
        usuarioId: usuariosAdmin.id,
        correo: usuariosAdmin.correo,
        nombre: usuariosAdmin.nombre,
        ultimaActividadEn: sesionesAdmin.ultimaActividadEn,
        expiraEn: sesionesAdmin.expiraEn,
      })
      .from(sesionesAdmin)
      .innerJoin(usuariosAdmin, eq(sesionesAdmin.usuarioId, usuariosAdmin.id))
      .where(and(eq(sesionesAdmin.tokenHash, tokenHash), gt(sesionesAdmin.expiraEn, ahora)))
      .limit(1);

    return fila ?? null;
  }

  async tocarActividadSesion(sesionId: string): Promise<void> {
    const db = obtenerDb();
    await db
      .update(sesionesAdmin)
      .set({ ultimaActividadEn: new Date() })
      .where(eq(sesionesAdmin.id, sesionId));
  }

  async eliminarSesionPorId(sesionId: string, tx?: TransaccionBD): Promise<void> {
    const db = tx ?? obtenerDb();
    await db.delete(sesionesAdmin).where(eq(sesionesAdmin.id, sesionId));
  }

  async eliminarSesionPorTokenHash(tokenHash: string, tx?: TransaccionBD): Promise<void> {
    const db = tx ?? obtenerDb();
    await db.delete(sesionesAdmin).where(eq(sesionesAdmin.tokenHash, tokenHash));
  }

  async eliminarOtrasSesionesUsuario(
    usuarioId: string,
    exceptoSesionId: string,
    tx?: TransaccionBD
  ): Promise<number> {
    const db = tx ?? obtenerDb();
    const borradas = await db
      .delete(sesionesAdmin)
      .where(and(eq(sesionesAdmin.usuarioId, usuarioId), ne(sesionesAdmin.id, exceptoSesionId)))
      .returning({ id: sesionesAdmin.id });
    return borradas.length;
  }

  async listarSesionesActivasUsuario(usuarioId: string): Promise<SesionActivaResumen[]> {
    const db = obtenerDb();
    const ahora = new Date();
    return db
      .select({
        id: sesionesAdmin.id,
        direccionIp: sesionesAdmin.direccionIp,
        agenteUsuario: sesionesAdmin.agenteUsuario,
        creadoEn: sesionesAdmin.creadoEn,
        ultimaActividadEn: sesionesAdmin.ultimaActividadEn,
        expiraEn: sesionesAdmin.expiraEn,
      })
      .from(sesionesAdmin)
      .where(and(eq(sesionesAdmin.usuarioId, usuarioId), gt(sesionesAdmin.expiraEn, ahora)))
      .orderBy(desc(sesionesAdmin.ultimaActividadEn));
  }

  async listarEventosSeguridadRecientes(
    usuarioId: string,
    limite = 8
  ): Promise<EventoSeguridadResumen[]> {
    const db = obtenerDb();
    return db
      .select({
        id: registrosAuditoria.id,
        accion: registrosAuditoria.accion,
        direccionIp: registrosAuditoria.direccionIp,
        creadoEn: registrosAuditoria.creadoEn,
      })
      .from(registrosAuditoria)
      .where(
        and(eq(registrosAuditoria.usuarioId, usuarioId), eq(registrosAuditoria.tipoEntidad, "auth"))
      )
      .orderBy(desc(registrosAuditoria.creadoEn))
      .limit(limite);
  }

  async listarCambiosProductosRecientes(limite = 150): Promise<EventoCambioProductoResumen[]> {
    const db = obtenerDb();
    const filas = await db
      .select({
        id: registrosAuditoria.id,
        accion: registrosAuditoria.accion,
        tipoEntidad: registrosAuditoria.tipoEntidad,
        entidadId: registrosAuditoria.entidadId,
        detalleJson: registrosAuditoria.detalleJson,
        direccionIp: registrosAuditoria.direccionIp,
        usuarioNombre: usuariosAdmin.nombre,
        creadoEn: registrosAuditoria.creadoEn,
      })
      .from(registrosAuditoria)
      .leftJoin(usuariosAdmin, eq(registrosAuditoria.usuarioId, usuariosAdmin.id))
      .where(inArray(registrosAuditoria.tipoEntidad, ["producto", "producto_lote"]))
      .orderBy(desc(registrosAuditoria.creadoEn))
      .limit(limite);

    return filas.map((f) => ({
      ...f,
      detalleJson: (f.detalleJson ?? {}) as Record<string, unknown>,
    }));
  }

  async limpiarSesionesExpiradas(tx?: TransaccionBD): Promise<void> {
    const db = tx ?? obtenerDb();
    await db.delete(sesionesAdmin).where(lt(sesionesAdmin.expiraEn, new Date()));
  }
}

export const repositorioAuth = new RepositorioAuthDrizzle();
