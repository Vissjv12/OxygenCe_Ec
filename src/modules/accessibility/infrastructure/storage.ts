import {
  CLAVE_ALMACENAMIENTO_ACCESIBILIDAD,
  PREFERENCIAS_POR_DEFECTO,
  type EscalaFuente,
  type PreferenciasAccesibilidad,
  type TemaVisual,
} from "../domain/preferences";

const TEMAS_VALIDOS = new Set<TemaVisual>(["claro", "oscuro"]);
const ESCALAS_VALIDAS = new Set<EscalaFuente>(["pequeno", "normal", "grande", "extra"]);

export function cargarPreferenciasAccesibilidad(): PreferenciasAccesibilidad {
  if (typeof window === "undefined") return PREFERENCIAS_POR_DEFECTO;

  try {
    const crudo = window.localStorage.getItem(CLAVE_ALMACENAMIENTO_ACCESIBILIDAD);
    if (!crudo) return PREFERENCIAS_POR_DEFECTO;

    const parsed = JSON.parse(crudo) as Partial<PreferenciasAccesibilidad>;
    return {
      tema: parsed.tema && TEMAS_VALIDOS.has(parsed.tema) ? parsed.tema : "claro",
      escalaFuente:
        parsed.escalaFuente && ESCALAS_VALIDAS.has(parsed.escalaFuente)
          ? parsed.escalaFuente
          : "normal",
      altoContraste: Boolean(parsed.altoContraste),
      reducirMovimiento: Boolean(parsed.reducirMovimiento),
    };
  } catch {
    return PREFERENCIAS_POR_DEFECTO;
  }
}

export function guardarPreferenciasAccesibilidad(prefs: PreferenciasAccesibilidad): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CLAVE_ALMACENAMIENTO_ACCESIBILIDAD, JSON.stringify(prefs));
  } catch {
    // Ignora si el navegador bloquea almacenamiento local
  }
}

/**
 * Aplica los atributos semánticos al elemento raíz <html> para que
 * src/styles/accessibility.css controle el tema, escala y contraste de forma global.
 */
export function aplicarPreferenciasAlDocumento(prefs: PreferenciasAccesibilidad): void {
  if (typeof document === "undefined") return;
  const raiz = document.documentElement;
  raiz.setAttribute("data-tema", prefs.tema);
  raiz.setAttribute("data-escala-fuente", prefs.escalaFuente);
  raiz.setAttribute("data-alto-contraste", String(prefs.altoContraste));
  raiz.setAttribute("data-reducir-movimiento", String(prefs.reducirMovimiento));
}
