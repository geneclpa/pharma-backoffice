/**
 * Lógica común de crear, editar y borrar, para usar desde las acciones
 * de servidor de cada sección (fabricantes, marcas, productos…).
 */

import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readAfterSave } from "./after-save";
import { ApiError, api } from "./api";
import type { FormState } from "./form-state";
import { LIST_MEMORY_COOKIE, rememberedListHref } from "./list-memory";
import { editHref } from "./resources";

/** Código del mensaje de éxito que se muestra al volver al listado. */
export type FlashCode = "creado" | "guardado" | "eliminado" | "descartado" | "recuperado" | "contrasena";

/**
 * Lee campos de texto de un formulario.
 * Los vacíos se convierten en null para que la API los guarde vacíos.
 */
export function readFields<K extends string>(
  formData: FormData,
  fields: readonly K[],
): Record<K, string | null> {
  const values = {} as Record<K, string | null>;
  for (const field of fields) {
    const value = String(formData.get(field) ?? "").trim();
    values[field] = value === "" ? null : value;
  }
  return values;
}

/** Convierte un valor de formulario en número (p. ej. el id de un desplegable). */
export function toNumberOrNull(value: string | null): number | null {
  return value === null ? null : Number(value);
}

/**
 * Estado elegido en el formulario, listo para añadir al body.
 * Si no hay selector (altas), no se envía y la API usa el suyo.
 */
export function readStatus(formData: FormData): { active?: boolean } {
  const value = formData.get("active");
  return value === null ? {} : { active: value === "1" };
}

/** Identificador de un recurso: un número (id) o un texto (SKU). */
export type ResourceKey = number | string;

/** Ruta de un recurso concreto, p. ej. "/api/v1/products/ABC%2F1". */
export function resourceUrl(basePath: string, key: ResourceKey): string {
  return `${basePath}/${encodeURIComponent(String(key))}`;
}

/**
 * Si se pulsó "Guardar y seguir editando", devuelve cómo construir la
 * dirección de la ficha a partir de lo guardado; si no, undefined
 * (y saveResource vuelve al listado).
 *
 * @param keyOf Qué identifica al elemento guardado (su id, su SKU…)
 */
export function stayOnEdit<T>(
  formData: FormData,
  listPath: string,
  keyOf: (saved: T) => ResourceKey,
): ((saved: T) => string) | undefined {
  if (readAfterSave(formData) !== "stay") return undefined;
  return (saved) => editHref(listPath, keyOf(saved));
}

/** Listado con la búsqueda que tenía (si la hay) y el aviso de éxito. */
async function listHrefWithMessage(listPath: string, ok: FlashCode): Promise<string> {
  const cookieStore = await cookies();
  return rememberedListHref(cookieStore.get(LIST_MEMORY_COOKIE)?.value, listPath, ok);
}

/** Convierte un error de la API en estado de formulario. */
export function toFormState(error: unknown): FormState {
  if (error instanceof ApiError) {
    return { message: error.message, errors: error.details };
  }
  throw error;
}

/**
 * Ejecuta una llamada a la API y, si va bien, redirige.
 * Si la API la rechaza, devuelve el error para mostrarlo en el formulario.
 *
 * @param call        La llamada, p. ej. () => api.delete(...)
 * @param redirectTo  Página a la que ir si todo va bien
 */
export async function runAction(call: () => Promise<unknown>, redirectTo: string): Promise<FormState> {
  try {
    await call();
  } catch (error) {
    return toFormState(error);
  }
  // redirect() funciona lanzando un aviso interno: debe ir fuera del try.
  redirect(redirectTo);
}

/**
 * Crea (sin clave) o actualiza (con clave) un recurso y redirige.
 *
 * @param apiPath   Ruta del recurso en la API, p. ej. "/api/v1/brands"
 * @param key       null para crear; el id o SKU para editar
 * @param body      Datos a enviar
 * @param listPath  Página del panel a la que volver, p. ej. "/marcas"
 * @param stayHref  Si se indica, en vez de volver al listado se va a la
 *                  ficha que devuelve (recibe lo que guardó la API).
 */
export async function saveResource<T = unknown>(
  apiPath: string,
  key: ResourceKey | null,
  body: unknown,
  listPath: string,
  stayHref?: (saved: T) => string,
): Promise<FormState> {
  let saved: T;
  try {
    const result =
      key === null
        ? await api.post<T>(apiPath, body)
        : await api.put<T>(resourceUrl(apiPath, key), body);
    saved = result.data;
  } catch (error) {
    return toFormState(error);
  }
  // redirect() funciona lanzando un aviso interno: debe ir fuera del try.
  const ok = key === null ? "creado" : "guardado";
  redirect(stayHref ? `${stayHref(saved)}?ok=${ok}` : await listHrefWithMessage(listPath, ok));
}

/** Borra un recurso y vuelve al listado. */
export async function deleteResource(
  apiPath: string,
  key: ResourceKey,
  listPath: string,
): Promise<FormState> {
  return runAction(() => api.delete(resourceUrl(apiPath, key)), await listHrefWithMessage(listPath, "eliminado"));
}
