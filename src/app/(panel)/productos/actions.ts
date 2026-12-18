"use server";

import { deleteResource, readFields, saveResource, toNumberOrNull } from "@/lib/crud";
import type { FormState } from "@/lib/form-state";
import { RESOURCES } from "@/lib/resources";

const { api, path } = RESOURCES.products;
const FIELDS = [
  "sku",
  "name",
  "brand_id",
  "short_description",
  "long_description",
  "meta_title",
  "meta_description",
] as const;

/**
 * Crea (sku = null) o actualiza un producto.
 * Al editar no se envían las imágenes: así la API las deja como están.
 */
export async function saveProduct(sku: string | null, _prev: FormState, formData: FormData) {
  const values = readFields(formData, FIELDS);
  const body = {
    ...values,
    // Al editar, el SKU no cambia: es el de la URL.
    sku: sku ?? values.sku,
    brand_id: toNumberOrNull(values.brand_id),
  };
  return saveResource(api, sku, body, path);
}

/** Solo el admin puede borrar (lo comprueba la API). */
export async function deleteProduct(sku: string, _prev: FormState) {
  return deleteResource(api, sku, path);
}
