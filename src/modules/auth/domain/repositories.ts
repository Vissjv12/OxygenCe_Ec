import type { TransaccionBD } from "@/core/db";
import type {
  EventoCambioProductoResumen,
  EventoSeguridadResumen,
  SesionActivaResumen,
  SesionAdminActiva,
  UsuarioAdmin,
} from "./entities";

export interface NuevaSesionDatos {
  usuarioId: string;
  tokenHash: string;
  direccionIp: string;
  agenteUsuario: string;
  expiraEn: Date;
}

/**
 * DIP: Puerto de persistencia de autenticación desacoplado de Drizzle/PostgreSQL.
 */
export interface IRepositorioAuth {
  buscarUsuarioPorCorreo(correo: string, tx?: TransaccionBD): Promise<UsuarioAdmin | null>;
  buscarUsuarioPorId(id: string, tx?: TransaccionBD): Promise<UsuarioAdmin | null>;
  registrarIntentoFallido(
    usuarioId: string,
    intentos: number,
    bloqueadoHasta: Date | null,
    tx?: TransaccionBD
  ): Promise<void>;
  reiniciarIntentosFallidos(usuarioId: string, tx?: TransaccionBD): Promise<void>;
  actualizarContrasena(usuarioId: string, nuevoHash: string, tx?: TransaccionBD): Promise<void>;
  crearSesion(datos: NuevaSesionDatos, tx?: TransaccionBD): Promise<string>;
  buscarSesionActivaPorTokenHash(tokenHash: string): Promise<SesionAdminActiva | null>;
  tocarActividadSesion(sesionId: string): Promise<void>;
  eliminarSesionPorId(sesionId: string, tx?: TransaccionBD): Promise<void>;
  eliminarSesionPorTokenHash(tokenHash: string, tx?: TransaccionBD): Promise<void>;
  eliminarOtrasSesionesUsuario(
    usuarioId: string,
    exceptoSesionId: string,
    tx?: TransaccionBD
  ): Promise<number>;
  listarSesionesActivasUsuario(usuarioId: string): Promise<SesionActivaResumen[]>;
  listarEventosSeguridadRecientes(
    usuarioId: string,
    limite?: number
  ): Promise<EventoSeguridadResumen[]>;
  listarCambiosProductosRecientes(limite?: number): Promise<EventoCambioProductoResumen[]>;
  limpiarSesionesExpiradas(tx?: TransaccionBD): Promise<void>;
}
