/**
 * Verificación explícita de mismo origen (CSRF Defense-in-Depth, CWE-352)
 * para Route Handlers POST en /api/*.
 */
export function esOrigenPermitido(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    // Peticiones same-origin sin Origin (ej. curl interno o fetch server-side):
    // exigir que si existe Sec-Fetch-Site no sea cross-site.
    const fetchSite = request.headers.get("sec-fetch-site");
    if (fetchSite && fetchSite.toLowerCase() === "cross-site") {
      return false;
    }
    return true;
  }

  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return false;

  try {
    const urlOrigin = new URL(origin);
    const hostEsperado = host.split(",")[0]?.trim().toLowerCase();
    return urlOrigin.host.toLowerCase() === hostEsperado;
  } catch {
    return false;
  }
}
