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
 * @param id        null para crear; el id para editar
 * @param body      Datos a enviar
 * @param listPath  Página del panel a la que volver, p. ej. "/marcas"
 */
export async function saveResource(
  apiPath: string,
  id: number | null,
  body: unknown,
  listPath: string,
): Promise<FormState> {
  try {
    if (id === null) await api.post(apiPath, body);
    else await api.put(`${apiPath}/${id}`, body);
  } catch (error) {
    return toFormState(error);
  }
  // redirect() funciona lanzando un aviso interno: debe ir fuera del try.
  redirect(`${listPath}?ok=${id === null ? "creado" : "guardado"}`);
}

/** Borra un recurso y vuelve al listado. */
export async function deleteResource(
  apiPath: string,
  id: number,
  listPath: string,
): Promise<FormState> {
  try {
    await api.delete(`${apiPath}/${id}`);
  } catch (error) {
    return toFormState(error);
  }
  redirect(`${listPath}?ok=eliminado`);
}
