/**
 * Proxy: se ejecuta antes de mostrar cualquier página.
 * (En Next.js 16 sustituye al antiguo "middleware".)
 *
 * - Sin sesión válida → se envía a /login.
 * - Con sesión válida y entrando en /login → se envía al panel.
 * - En los listados, recuerda la búsqueda al salir y la recupera al volver
 *   (ver src/lib/list-memory.ts).
 *
 * Excepciones (las dejan pasar porque gestionan ellas la sesión):
 * - Envíos de formulario (Server Actions, cabecera "next-action"): si se
 *   redirigiera al login se perdería lo escrito. La acción llama a la API,
 *   que comprueba el token, y si caducó el formulario muestra un aviso.
 * - /session/renew: la consulta el panel para saber si la sesión sigue viva.
 */

import { NextResponse, type NextRequest } from "next/server";
import { handleListMemory } from "@/lib/list-memory";
import { SESSION_COOKIE, decodeToken, isExpired } from "@/lib/session";
import { SESSION_RENEW_PATH } from "@/lib/session-paths";

export function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const user = token ? decodeToken(token) : null;
  const loggedIn = user !== null && !isExpired(user);

  const isLoginPage = request.nextUrl.pathname === "/login";

  if (request.headers.has("next-action") || request.nextUrl.pathname === SESSION_RENEW_PATH) {
    return NextResponse.next();
  }

  if (!loggedIn && !isLoginPage) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    // Si había un token caducado o roto, lo borramos.
    if (token) response.cookies.delete(SESSION_COOKIE);
    return response;
  }

  if (loggedIn && isLoginPage) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return handleListMemory(request) ?? NextResponse.next();
}

export const config = {
  // Todas las rutas menos los archivos internos de Next.js y los estáticos.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};
