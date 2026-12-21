/**
 * Recordar la búsqueda de cada listado.
 *
 * Al volver a un listado desde otra página (la ficha de un producto, el menú,
 * después de guardar…) se recupera la búsqueda, los filtros, el orden y la
 * página que tenía. Dentro del propio listado manda lo que se pide: así
 * «Quitar» o volver a la página 1 funcionan como siempre.
 *
 * Se guarda en una cookie que dura lo que la sesión del navegador y se borra
 * al cerrar sesión. La usa src/proxy.ts antes de mostrar la página, y
 * src/lib/crud.ts al volver al listado después de guardar o borrar.
 */

import { NextResponse, type NextRequest } from "next/server";
import { RESOURCES } from "./resources";

export const LIST_MEMORY_COOKIE = "pharma_lists";

/** Listados que recuerdan su búsqueda. */
const LIST_PATHS: readonly string[] = Object.values(RESOURCES).map((resource) => resource.path);

/** Parámetros que no forman parte de la búsqueda: el aviso de "guardado" y el interno de Next.js. */
const IGNORED_PARAMS = ["ok", "_rsc"];

/** Tamaño máximo de lo que se recuerda de cada listado, en caracteres. */
const MAX_QUERY_LENGTH = 1000;

type Memory = Record<string, string>;

/** Lee la cookie; si está estropeada, se empieza de cero. */
function parseMemory(cookieValue: string | undefined): Memory {
  try {
    const value: unknown = JSON.parse(cookieValue ?? "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? (value as Memory) : {};
  } catch {
    return {};
  }
}

const readMemory = (request: NextRequest) => parseMemory(request.cookies.get(LIST_MEMORY_COOKIE)?.value);

/**
 * Dirección del listado con la búsqueda recordada y un aviso, p. ej.
 * "/productos?q=klorane&ok=guardado". La usan las acciones de guardar y
 * borrar, que no pasan por el proxy al volver.
 */
export function rememberedListHref(cookieValue: string | undefined, listPath: string, ok: string): string {
  const query = new URLSearchParams(parseMemory(cookieValue)[listPath] ?? "");
  query.set("ok", ok);
  return `${listPath}?${query}`;
}

function writeMemory(response: NextResponse, memory: Memory) {
  if (Object.keys(memory).length === 0) {
    response.cookies.delete(LIST_MEMORY_COOKIE);
    return;
  }
  response.cookies.set(LIST_MEMORY_COOKIE, JSON.stringify(memory), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    // Sin maxAge: se olvida al cerrar el navegador.
  });
}

/** Ruta de la página desde la que se llega (la cabecera Referer), o null. */
function comingFrom(request: NextRequest): string | null {
  const referer = request.headers.get("referer");
  if (!referer) return null;
  try {
    const url = new URL(referer);
    return url.origin === request.nextUrl.origin ? url.pathname : null;
  } catch {
    return null;
  }
}

/** Next.js pide páginas por adelantado (prefetch): esas peticiones no cuentan como visitas. */
function isPrefetch(request: NextRequest): boolean {
  return (
    request.headers.has("next-router-prefetch") ||
    request.headers.get("purpose") === "prefetch" ||
    request.headers.get("sec-purpose")?.includes("prefetch") === true
  );
}

/**
 * Si la petición es de un listado, recuerda su búsqueda o la recupera.
 *
 * @returns La respuesta a dar, o null si esta petición no es de un listado.
 */
export function handleListMemory(request: NextRequest): NextResponse | null {
  const { pathname, searchParams } = request.nextUrl;
  if (request.method !== "GET" || !LIST_PATHS.includes(pathname) || isPrefetch(request)) return null;

  // Lo que define la búsqueda: sin los parámetros ignorados ni los vacíos (p. ej. "Todas las marcas").
  const query = new URLSearchParams(
    [...searchParams].filter(([name, value]) => value !== "" && !IGNORED_PARAMS.includes(name)),
  );
  const current = query.toString();

  const memory = readMemory(request);
  const saved = memory[pathname];
  const fromSamePage = comingFrom(request) === pathname;

  // Se llega de fuera sin búsqueda: se recupera la que tenía.
  if (current === "" && saved && !fromSamePage) {
    const target = new URL(`${pathname}?${saved}`, request.url);
    const ok = searchParams.get("ok");
    if (ok) target.searchParams.set("ok", ok);
    return NextResponse.redirect(target);
  }

  if (current === (saved ?? "")) return null;

  // Ha cambiado la búsqueda: se recuerda la nueva (o se olvida si ya no hay).
  const response = NextResponse.next();
  if (current === "" || current.length > MAX_QUERY_LENGTH) delete memory[pathname];
  else memory[pathname] = current;
  writeMemory(response, memory);
  return response;
}
