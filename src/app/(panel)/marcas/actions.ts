"use server";

import { ApiError, api as apiClient } from "@/lib/api";
import { deleteResource, readFields, readStatus, saveResource, stayOnEdit, toNumberOrNull } from "@/lib/crud";
import type { FormState } from "@/lib/form-state";
import { RESOURCES } from "@/lib/resources";
import type { Brand, Manufacturer } from "@/lib/types";

const { api, path } = RESOURCES.brands;
const FIELDS = ["manufacturer_id", "name", "short_description", "long_description"] as const;

/** Crea (id = null) o actualiza una marca. */
export async function saveBrand(id: number | null, _prev: FormState, formData: FormData) {
  const values = readFields(formData, FIELDS);
  const body = {
    ...values,
    ...readStatus(formData),
    manufacturer_id: toNumberOrNull(values.manufacturer_id),
  };
  const stayHref = stayOnEdit<Brand>(formData, path, (saved) => saved.id);
  return saveResource(api, id, body, path, stayHref);
}

/** Lo que se copia de un fabricante a una marca cuando son la misma. */
export type ManufacturerTexts = Pick<Manufacturer, "name" | "short_description" | "long_description">;

/**
 * Nombre y descripciones de un fabricante, para rellenar con ellos el
 * formulario de la marca. Devuelve un mensaje si no se pueden leer.
 */
export async function getManufacturerTexts(id: number): Promise<ManufacturerTexts | { error: string }> {
  if (!Number.isInteger(id) || id <= 0) return { error: "Elige primero un fabricante." };
  try {
    const { data } = await apiClient.get<Manufacturer>(`${RESOURCES.manufacturers.api}/${id}`);
    return { name: data.name, short_description: data.short_description, long_description: data.long_description };
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message };
    throw error;
  }
}

export async function deleteBrand(id: number, _prev: FormState) {
  return deleteResource(api, id, path);
}
