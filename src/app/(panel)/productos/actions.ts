"use server";

import { readAfterSave } from "@/lib/after-save";
import { deleteResource, readFields, saveResource, toNumberOrNull } from "@/lib/crud";
import type { FormState } from "@/lib/form-state";
import { RESOURCES, editHref } from "@/lib/resources";
import type { Product } from "@/lib/types";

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
 * Lee la lista de imágenes que el editor envía como JSON.
 * Si falta o no es válida devuelve undefined: entonces no se envía
 * "images" y la API deja las imágenes como están.
 */
function readImages(formData: FormData): unknown[] | undefined {
  const raw = formData.get("images");
  if (typeof raw !== "string") return undefined;
  try {
    const images: unknown = JSON.parse(raw);
    return Array.isArray(images) ? images : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Crea (sku = null) o actualiza un producto.
 * Imágenes: las actuales van con su id (la API las conserva) y las nuevas
 * con su URL (la API las descarga).
 */
export async function saveProduct(sku: string | null, _prev: FormState, formData: FormData) {
  const values = readFields(formData, FIELDS);
  const images = readImages(formData);
  const body = {
    ...values,
    // Al editar, el SKU no cambia: es el de la URL.
    sku: sku ?? values.sku,
    brand_id: toNumberOrNull(values.brand_id),
    ...(images !== undefined && { images }),
  };
  // "Guardar y seguir editando": volver a la ficha (la del nuevo, si era un alta).
  const stayHref =
    readAfterSave(formData) === "stay" ? (saved: Product) => editHref(path, saved.sku) : undefined;
  return saveResource(api, sku, body, path, stayHref);
}

/** Solo el admin puede borrar (lo comprueba la API). */
export async function deleteProduct(sku: string, _prev: FormState) {
  return deleteResource(api, sku, path);
}
