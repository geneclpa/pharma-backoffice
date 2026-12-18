/**
 * Cliente común para hablar con la API en PHP.
 *
 * TODAS las llamadas a la API pasan por aquí. Así, en un único sitio:
 *  - se añade el token de la sesión,
 *  - se lee el formato { status, data, meta },
 *  - y se tratan los errores siempre igual.
 */

import "server-only"; // falla al compilar si se importa desde el navegador
import { headers as requestHeaders } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getToken } from "./session";

/** Datos de paginación que acompañan a los listados. */
export type ApiMeta = {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
};

export type ApiResult<T> = {
  data: T;
  meta?: ApiMeta;
};

/** Error devuelto por la API (o por no poder conectar con ella). */
export class ApiError extends Error {
  constructor(
    message: string,
    /** Código HTTP (0 si no hubo conexión). */
    public status: number,
    /** Código interno de la API, p. ej. VALIDATION_ERROR. */
    public code?: string,
    /** Errores por campo: { email: "El email es requerido." } */
    public details?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type QueryValue = string | number | boolean | null | undefined;

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  /** Datos a enviar; se convierten a JSON. */
  body?: unknown;
  /** Parámetros de la URL, p. ej. { page: 2, per_page: 20 }. */
  query?: Record<string, QueryValue>;
  /** false para llamadas sin sesión (solo el login). */
  auth?: boolean;
  /**
   * true: si la sesión no vale, lanzar ApiError en vez de ir al login
   * (lo usa la renovación de sesión, que decide ella qué hacer).
   */
  throwOnUnauthorized?: boolean;
};

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const url = new URL(path, process.env.API_URL);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

/** Mensaje cuando la sesión caduca en mitad de un envío de formulario. */
export const SESSION_EXPIRED_MESSAGE =
  "Tu sesión ha caducado. Para no perder lo que has escrito, abre el panel en otra pestaña, " +
  "inicia sesión y vuelve a pulsar el botón aquí.";

/**
 * true si la petición actual es un envío de formulario (Server Action).
 * Next.js marca esas peticiones con la cabecera "next-action".
 */
async function isServerAction(): Promise<boolean> {
  try {
    return (await requestHeaders()).has("next-action");
  } catch {
    return false;
  }
}

/**
 * Sin sesión válida:
 * - Al ver una página → se cierra la sesión y se va al login.
 * - Al enviar un formulario → se devuelve un error y el formulario
 *   se queda como está, para no perder lo escrito.
 */
async function sessionExpired(throwAlways = false): Promise<never> {
  if (throwAlways || (await isServerAction())) {
    throw new ApiError(SESSION_EXPIRED_MESSAGE, 401, "SESSION_EXPIRED");
  }
  redirect("/logout");
}

export async function apiRequest<T>(
  path: string,
  { method = "GET", body, query, auth = true, throwOnUnauthorized = false }: RequestOptions = {},
): Promise<ApiResult<T>> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  if (auth) {
    const token = await getToken();
    if (!token) await sessionExpired(throwOnUnauthorized);
    headers.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store", // datos siempre frescos en un panel de administración
    });
  } catch {
    throw new ApiError("No se pudo conectar con la API. ¿Está encendida?", 0);
  }

  const json = await res.json().catch(() => null);

  // Sesión caducada o token inválido.
  if (res.status === 401 && auth) await sessionExpired(throwOnUnauthorized);

  if (!res.ok || json?.status !== "success") {
    throw new ApiError(
      json?.error?.message ?? `Error inesperado de la API (${res.status}).`,
      res.status,
      json?.error?.code,
      json?.error?.details,
    );
  }

  return { data: json.data as T, meta: json.meta };
}

/** Una página de un listado. */
export type Page<T> = {
  items: T[];
  meta: ApiMeta;
};

/** Máximo de elementos por página que acepta la API. */
const MAX_PER_PAGE = 100;

/** Pide una página de un listado. */
export async function getPage<T>(
  path: string,
  page: number,
  perPage = 20,
  /** Parámetros extra para la API, p. ej. { sort: "sku", order: "desc" }. */
  query: Record<string, QueryValue> = {},
): Promise<Page<T>> {
  const { data, meta } = await apiRequest<T[]>(path, {
    query: { ...query, page, per_page: perPage },
  });
  return {
    items: data,
    meta: meta ?? { page, per_page: perPage, total: data.length, total_pages: 1 },
  };
}

/** Pide TODOS los elementos de un listado (recorriendo las páginas). Para desplegables. */
export async function getAll<T>(path: string): Promise<T[]> {
  const first = await getPage<T>(path, 1, MAX_PER_PAGE);
  const items = [...first.items];
  for (let page = 2; page <= first.meta.total_pages; page++) {
    items.push(...(await getPage<T>(path, page, MAX_PER_PAGE)).items);
  }
  return items;
}

/** Pide un elemento; si la API dice que no existe, muestra la página 404. */
export async function getOne<T>(path: string): Promise<T> {
  try {
    return (await apiRequest<T>(path)).data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

/** Atajos para que el resto del código se lea mejor. */
export const api = {
  get: <T>(path: string, query?: RequestOptions["query"]) =>
    apiRequest<T>(path, { query }),
  post: <T>(path: string, body: unknown) =>
    apiRequest<T>(path, { method: "POST", body }),
  put: <T>(path: string, body: unknown) =>
    apiRequest<T>(path, { method: "PUT", body }),
  delete: <T>(path: string) => apiRequest<T>(path, { method: "DELETE" }),
};
