/**
 * Proxy: se ejecuta antes de mostrar cualquier página.
 * (En Next.js 16 sustituye al antiguo "middleware".)
 *
 * - Sin sesión válida → se envía a /login.
 * - Con sesión válida y entrando en /login → se envía al panel.
 */

import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, decodeToken, isExpired } from "@/lib/session";

export function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const user = token ? decodeToken(token) : null;
  const loggedIn = user !== null && !isExpired(user);

  const isLoginPage = request.nextUrl.pathname === "/login";

  if (!loggedIn && !isLoginPage) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    // Si había un token caducado o roto, lo borramos.
    if (token) response.cookies.delete(SESSION_COOKIE);
    return response;
  }

  if (loggedIn && isLoginPage) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Todas las rutas menos los archivos internos de Next.js y los estáticos.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};
