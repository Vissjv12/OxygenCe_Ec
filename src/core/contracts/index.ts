import type { TransaccionBD } from "@/core/db";

/**
 * Gestor de transacciones ACID (Dependency Inversion).
 */
export interface ITransactionManager {
  ejecutar<T>(operacion: (tx: TransaccionBD) => Promise<T>): Promise<T>;
}

/**
 * Contrato de almacenamiento de medios/imágenes (LSP + DIP).
 * Permite cambiar Cloudinary por Cloudflare R2 o S3 sin alterar casos de uso.
 */
export interface FirmaSubidaMedia {
  timestamp: number;
  firma: string;
  apiKey: string;
  cloudName: string;
  carpeta: string;
  formatosPermitidos: string[];
  tamanoMaximoBytes: number;
}

export interface IMediaStorage {
  generarFirmaSubida(carpeta: string): Promise<FirmaSubidaMedia>;
  eliminarImagen(publicId: string): Promise<void>;
}

/**
 * Contrato de canal de contacto comercial (LSP + ISP).
 * Fase 1: CanalWhatsApp. Reemplazable/extensible sin tocar el catálogo.
 */
export interface ParametrosContactoProducto {
  numeroDestino: string;
  plantillaMensaje: string;
  nombreProducto: string;
  presentacion?: string;
  precioUsd?: string;
  enlaceProducto?: string;
}

export interface IContactChannel {
  construirEnlaceProducto(params: ParametrosContactoProducto): string;
  construirEnlaceDirecto(numeroDestino: string, mensaje: string): string;
}

/**
 * Registro inmutable de auditoría de seguridad (MITRE T1565.001).
 */
export interface EntradaAuditoria {
  usuarioId?: string | null;
  accion: string;
  tipoEntidad: string;
  entidadId?: string | null;
  detalle?: Record<string, unknown>;
  direccionIp?: string | null;
}

export interface IAuditLogger {
  registrar(entrada: EntradaAuditoria, tx?: TransaccionBD): Promise<void>;
}

/**
 * Contrato Open/Closed (OCP) para registrar módulos enchufables
 * (ej. Fase 1: 'catalog', Fase 2: 'tratamientos_ec').
 */
export interface IDefinicionModulo {
  clave: string;
  nombreAmigable: string;
  descripcion: string;
  rutaPublica?: string;
  rutaAdmin?: string;
  habilitadoPorDefecto: boolean;
}
