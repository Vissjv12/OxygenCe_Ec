import { NextResponse, type NextRequest } from "next/server";

const NOMBRE_COOKIE_SESION = "oxy_ec_session";

/**
 * Primera línea de defensa perimetral (MITRE T1565.001 / T1592).
 * La validación criptográfica contra PostgreSQL se vuelve a ejecutar
 * dentro de cada layout y Server Action (Defensa en Profundidad).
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

    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    response.headers.set("Cache-Control", "no-store, max-age=0");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
