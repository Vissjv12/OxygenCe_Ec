import { NextResponse, type NextRequest } from "next/server";

const isProd = process.env.NODE_ENV === "production";
const NOMBRE_COOKIE_SESION = isProd ? "__Host-oxy_ec_session" : "oxy_ec_session";

function construirCspAdminConNonce(nonce: string): string {
  const isDev = !isProd;
  return [
    "default-src 'self'",
    "img-src 'self' https://res.cloudinary.com data: blob:",
    "font-src 'self' https://fonts.gstatic.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    `connect-src 'self' https://api.cloudinary.com${isDev ? " ws: wss:" : ""}`,
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    ...(isProd ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}

/**
 * Primera línea de defensa perimetral en /admin/* (MITRE T1565.001 / T1592 / CWE-79):
 * 1) Genera CSP estricta con nonce único por petición (sin 'unsafe-inline' en script-src).
 * 2) Verifica presencia de cookie antes de continuar (la validación real en PostgreSQL
 *    ocurre en cada layout y Server Action — Defensa en Profundidad).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin")) {
    const esLogin = pathname === "/admin/login";
    const tieneCookie = Boolean(request.cookies.get(NOMBRE_COOKIE_SESION)?.value);

    if (!esLogin && !tieneCookie) {
      const urlLogin = new URL("/admin/login", request.url);
      return NextResponse.redirect(urlLogin);
    }

    const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
    const cspHeader = construirCspAdminConNonce(nonce);

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-nonce", nonce);
    requestHeaders.set("Content-Security-Policy", cspHeader);

    const response = NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });

    response.headers.set("Content-Security-Policy", cspHeader);
    response.headers.set("X-Frame-Options", "DENY");
    response.headers.set("X-Content-Type-Options", "nosniff");
    response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    response.headers.set("Cache-Control", "no-store, max-age=0");
    if (isProd) {
      response.headers.set(
        "Strict-Transport-Security",
        "max-age=63072000; includeSubDomains; preload"
      );
    }
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
