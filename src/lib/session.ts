/**
 * Cookie de sesión.
 *
 * El token (JWT) que devuelve la API se guarda en una cookie httpOnly.
 * El navegador la envía sola en cada petición, pero el JavaScript de la
 * página no puede leerla, así que un script malicioso no puede robarla.
 *
 * Este archivo no importa "server-only" porque también lo usa el proxy.
 */

import { cookies } from "next/headers";
import { LIST_MEMORY_COOKIE } from "./list-memory";

export const SESSION_COOKIE = "pharma_token";

export type Role = "admin" | "user";

type TokenInfo = {
  role: Role;
  /** Momento en que se emitió el token (segundos desde 1970). */
  iat: number;
  /** Momento en que caduca el token (segundos desde 1970). */
  exp: number;
};

/**
 * Lee el rol y la caducidad que lleva dentro un JWT.
 *
 * Un JWT tiene tres partes separadas por puntos; la del medio contiene
 * los datos en base64. Aquí NO se comprueba la firma: eso lo hace la API.
 * Solo sirve para que el proxy decida rápido si mandar a /login.
 */
export function decodeToken(token: string): TokenInfo | null {
  try {
    const payload = JSON.parse(
      Buffer.from(token.split(".")[1], "base64url").toString("utf8"),
    );
    if (typeof payload.exp !== "number" || !payload.data) return null;
    return {
      role: payload.data.role === "admin" ? "admin" : "user",
      iat: typeof payload.iat === "number" ? payload.iat : payload.exp,
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}

/** true si el token ya caducó. */
export function isExpired(info: TokenInfo): boolean {
  return info.exp * 1000 <= Date.now();
}

/**
 * true si al token le queda menos de la mitad de su vida.
 * Es el momento de renovarlo (ver /session/renew).
 */
export function needsRenewal(info: TokenInfo): boolean {
  const lifetime = info.exp - info.iat;
  const remaining = info.exp - Date.now() / 1000;
  return remaining < lifetime / 2;
}

/** Devuelve el token guardado en la cookie, o null si no hay. */
export async function getToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE)?.value ?? null;
}

/** Guarda el token en la cookie httpOnly. */
export async function saveToken(token: string, maxAgeSeconds: number) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true, // el JavaScript del navegador no puede leerla
    secure: process.env.NODE_ENV === "production", // solo HTTPS en producción
    sameSite: "lax", // no se envía desde otras webs (protege de CSRF)
    path: "/",
    maxAge: maxAgeSeconds, // caduca a la vez que el token
  });
}

/** Respuesta de la API al entrar (login) y al renovar la sesión. */
export type TokenResponse = {
  token: string;
  /** Segundos de vida del token. */
  expires_in: number;
};

/** Guarda el token que devolvió la API, con la duración que indica. */
export async function saveTokenResponse(data: TokenResponse) {
  await saveToken(data.token, Number(data.expires_in) || 3600);
}

/** Borra la cookie de sesión y, con ella, las búsquedas recordadas de los listados. */
export async function clearToken() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  cookieStore.delete(LIST_MEMORY_COOKIE);
}
