export type TemaVisual = "claro" | "oscuro";
export type EscalaFuente = "pequeno" | "normal" | "grande" | "extra";

export interface PreferenciasAccesibilidad {
  tema: TemaVisual;
  escalaFuente: EscalaFuente;
  altoContraste: boolean;
  reducirMovimiento: boolean;
}

export const PREFERENCIAS_POR_DEFECTO: PreferenciasAccesibilidad = {
  tema: "claro",
  escalaFuente: "normal",
  altoContraste: false,
  reducirMovimiento: false,
};

export const OPCIONES_ESCALA_FUENTE: {
  valor: EscalaFuente;
  etiqueta: string;
  porcentaje: string;
}[] = [
  { valor: "pequeno", etiqueta: "A-", porcentaje: "90%" },
  { valor: "normal", etiqueta: "Normal", porcentaje: "100%" },
  { valor: "grande", etiqueta: "A+", porcentaje: "112%" },
  { valor: "extra", etiqueta: "A++", porcentaje: "125%" },
];

export const CLAVE_ALMACENAMIENTO_ACCESIBILIDAD = "oxy_ec_accesibilidad_v1";
