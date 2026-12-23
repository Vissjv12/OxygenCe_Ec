const REGEX_E164 = /^\+?[1-9]\d{7,14}$/;

/**
 * Valida números de WhatsApp en formato internacional E.164 (MITRE T1566.002).
 * Devuelve solo dígitos listos para usar en https://wa.me/{digitos}.
 */
export function sanitizarNumeroWhatsApp(numeroCrudo: string): string {
  const limpio = numeroCrudo.replace(/[\s\-().]/g, "");
  if (!REGEX_E164.test(limpio)) {
    throw new Error(
      "Número de WhatsApp inválido. Usa formato internacional, por ejemplo +593991234567."
    );
  }
  return limpio.replace(/^\+/, "");
}

/**
 * Valida enlaces externos permitidos en redes sociales, botones de redirección y tratamientos.
 * Bloquea explícitamente javascript:, data:, vbscript: y http:// (MITRE CWE-601 / CWE-79).
 */
export function esUrlExternaSegura(urlCruda: string): boolean {
  const valor = urlCruda.trim();
  if (!valor) return false;
  try {
    const parsed = new URL(valor);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Valida rutas internas del sitio (deben empezar con "/" y nunca con "//").
 */
export function esRutaInternaSegura(rutaCruda: string): boolean {
  const valor = rutaCruda.trim();
  return valor.startsWith("/") && !valor.startsWith("//") && !valor.includes("\\");
}

export function validarDestinoRedireccion(
  tipo: "whatsapp" | "url_externa" | "ruta_interna",
  destino: string
): boolean {
  if (tipo === "url_externa") return esUrlExternaSegura(destino);
  if (tipo === "ruta_interna") return esRutaInternaSegura(destino);
  return true;
}
