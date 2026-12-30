/**
 * Neutraliza fórmulas peligrosas al exportar hacia CSV/Excel (CWE-1236 / CSV Injection).
 */
export function sanitizarCeldaCsv(valor: string | number | null | undefined): string {
  if (valor === null || valor === undefined) return "";
  const texto = String(valor);
  const neutralizado = /^[=+\-@\t\r]/.test(texto) ? `'${texto}` : texto;
  const escapado = neutralizado.replaceAll('"', '""');
  return `"${escapado}"`;
}
