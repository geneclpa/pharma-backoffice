/**
 * Lógica común de crear, editar y borrar, para usar desde las acciones
 * de servidor de cada sección (fabricantes, marcas, productos…).
 */

import "server-only";
import { redirect } from "next/navigation";
import { ApiError, api } from "./api";
import type { FormState } from "./form-state";

/** Código del mensaje de éxito que se muestra al volver al listado. */
export type FlashCode = "creado" | "guardado" | "eliminado";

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

/** Identificador de un recurso: un número (id) o un texto (SKU). */
export type ResourceKey = number | string;

/** Ruta de un recurso concreto, p. ej. "/api/v1/products/ABC%2F1". */
export function resourceUrl(basePath: string, key: ResourceKey): string {
  return `${basePath}/${encodeURIComponent(String(key))}`;
}

/** Convierte un error de la API en estado de formulario. */
function toFormState(error: unknown): FormState {
  if (error instanceof ApiError) {
    return { message: error.message, errors: error.details };
  }
  throw error;
}

/**
 * Crea (sin id) o actualiza (con id) un recurso y vuelve al listado.
 *
 * @param apiPath   Ruta del recurso en la API, p. ej. "/api/v1/brands"
 * @param key       null para crear; el id o SKU para editar
 * @param body      Datos a enviar
 * @param listPath  Página del panel a la que volver, p. ej. "/marcas"
 */
export async function saveResource(
  apiPath: string,
  key: ResourceKey | null,
  body: unknown,
  listPath: string,
): Promise<FormState> {
  try {
    if (key === null) await api.post(apiPath, body);
    else await api.put(resourceUrl(apiPath, key), body);
  } catch (error) {
    return toFormState(error);
  }
  // redirect() funciona lanzando un aviso interno: debe ir fuera del try.
  redirect(`${listPath}?ok=${key === null ? "creado" : "guardado"}`);
}

/** Borra un recurso y vuelve al listado. */
export async function deleteResource(
  apiPath: string,
  key: ResourceKey,
  listPath: string,
): Promise<FormState> {
  try {
    await api.delete(resourceUrl(apiPath, key));
  } catch (error) {
    return toFormState(error);
  }
  redirect(`${listPath}?ok=eliminado`);
}
