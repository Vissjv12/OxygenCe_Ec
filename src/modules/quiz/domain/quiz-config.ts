export type RangoEdad = "joven" | "treinta" | "cuarenta" | "cincuenta_mas";
export type PreocupacionPiel =
  | "acne"
  | "sequedad"
  | "manchas"
  | "arrugas"
  | "sensibilidad"
  | "post_procedimiento";
export type ClimaUsuario = "ciudad" | "altura_seco" | "humedo" | "viajero";
export type SensibilidadIngrediente =
  | "lavanda"
  | "rosa"
  | "tea_tree"
  | "aloe"
  | "hamamelis"
  | "citricos"
  | "ninguno";

export interface RespuestasQuiz {
  nombre: string;
  edad: RangoEdad;
  preocupaciones: PreocupacionPiel[];
  clima: ClimaUsuario;
  sensibilidades: SensibilidadIngrediente[];
}

export const OPCIONES_EDAD: { valor: RangoEdad; etiqueta: string }[] = [
  { valor: "joven", etiqueta: "Menos de 30 años" },
  { valor: "treinta", etiqueta: "30 a 39 años" },
  { valor: "cuarenta", etiqueta: "40 a 49 años" },
  { valor: "cincuenta_mas", etiqueta: "50 años o más" },
];

export const OPCIONES_PREOCUPACION: {
  valor: PreocupacionPiel;
  etiqueta: string;
  necesidadesSlugs: string[];
}[] = [
  {
    valor: "acne",
    etiqueta: "Acné, poros visibles e imperfecciones",
    necesidadesSlugs: ["piel-grasa-imperfecciones"],
  },
  {
    valor: "sequedad",
    etiqueta: "Piel tirante, descamada o seca",
    necesidadesSlugs: ["piel-seca", "barrera-debilitada"],
  },
  {
    valor: "manchas",
    etiqueta: "Manchas y tono desigual",
    necesidadesSlugs: ["tono-desigual"],
  },
  {
    valor: "arrugas",
    etiqueta: "Líneas de expresión y firmeza",
    necesidadesSlugs: ["lineas-de-expresion"],
  },
  {
    valor: "sensibilidad",
    etiqueta: "Sensibilidad, picazón o enrojecimiento",
    necesidadesSlugs: ["piel-sensible", "barrera-debilitada"],
  },
  {
    valor: "post_procedimiento",
    etiqueta: "Recuperación post-procedimiento estético",
    necesidadesSlugs: ["post-procedimiento", "piel-sensible"],
  },
];

export const OPCIONES_CLIMA: { valor: ClimaUsuario; etiqueta: string }[] = [
  { valor: "ciudad", etiqueta: "Ciudad grande (contaminación urbana)" },
  { valor: "altura_seco", etiqueta: "Altura o clima seco (ej. Sierra)" },
  { valor: "humedo", etiqueta: "Clima cálido o húmedo (ej. Costa / Amazonía)" },
  { valor: "viajero", etiqueta: "Viajo con frecuencia entre climas" },
];

export const OPCIONES_SENSIBILIDAD: {
  valor: SensibilidadIngrediente;
  etiqueta: string;
  palabrasExclusion: string[];
}[] = [
  { valor: "lavanda", etiqueta: "Lavanda", palabrasExclusion: ["lavanda", "lavender", "lavandula"] },
  { valor: "rosa", etiqueta: "Rosa", palabrasExclusion: ["rosa", "rose", "damascena"] },
  {
    valor: "tea_tree",
    etiqueta: "Árbol de té (Tea Tree)",
    palabrasExclusion: ["tea tree", "arbol de te", "árbol de té", "melaleuca"],
  },
  { valor: "aloe", etiqueta: "Aloe Vera", palabrasExclusion: ["aloe"] },
  {
    valor: "hamamelis",
    etiqueta: "Hamamelis (Witch Hazel)",
    palabrasExclusion: ["hamamelis", "witch hazel"],
  },
  {
    valor: "citricos",
    etiqueta: "Aceites cítricos",
    palabrasExclusion: ["citric", "cítric", "citrus", "limon", "limón", "naranja", "bergamot"],
  },
  { valor: "ninguno", etiqueta: "Ninguno de los anteriores", palabrasExclusion: [] },
];
