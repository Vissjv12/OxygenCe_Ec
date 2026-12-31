export interface UsuarioAdmin {
  id: string;
  correo: string;
  nombre: string;
  contrasenaHash: string;
  intentosFallidos: number;
  bloqueadoHasta: Date | null;
}

export interface SesionAdminActiva {
  sesionId: string;
  usuarioId: string;
  correo: string;
  nombre: string;
  ultimaActividadEn: Date;
  expiraEn: Date;
}

export interface SesionActivaResumen {
  id: string;
  direccionIp: string | null;
  agenteUsuario: string | null;
  creadoEn: Date;
  ultimaActividadEn: Date;
  expiraEn: Date;
}

export interface EventoSeguridadResumen {
  id: string;
  accion: string;
  direccionIp: string | null;
  creadoEn: Date;
}

export interface EventoCambioProductoResumen {
  id: string;
  accion: string;
  tipoEntidad: string;
  entidadId: string | null;
  detalleJson: Record<string, unknown>;
  direccionIp: string | null;
  usuarioNombre: string | null;
  creadoEn: Date;
}

export interface ResultadoLogin {
  exito: boolean;
  mensajeError?: string;
}
