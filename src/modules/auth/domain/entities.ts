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
  expiraEn: Date;
}

export interface ResultadoLogin {
  exito: boolean;
  mensajeError?: string;
}
