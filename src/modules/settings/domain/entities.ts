export type GrupoConfiguracion = "whatsapp" | "redes" | "contacto" | "anuncio" | "marca";

export interface EntradaConfiguracion {
  clave: string;
  grupo: GrupoConfiguracion;
  valor: string;
}

export interface ConfiguracionWhatsApp {
  numero: string;
  plantillaProducto: string;
  botonFlotante: boolean;
}

export interface ConfiguracionRedesContacto {
  anuncioTexto: string;
  marcaTagline: string;
  ubicacion: string;
  correo: string;
  horario: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  youtube: string;
}

export interface ConfiguracionGlobalCompleta {
  whatsapp: ConfiguracionWhatsApp;
  redesContacto: ConfiguracionRedesContacto;
}
