/**
 * Genera slugs limpios en español de forma automática para que
 * el proveedor nunca tenga que escribir identificadores técnicos.
 */
export function generarSlug(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
