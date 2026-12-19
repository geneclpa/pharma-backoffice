"use server";

import { deleteResource, readFields, readStatus, saveResource, stayOnEdit, toNumberOrNull } from "@/lib/crud";
import type { FormState } from "@/lib/form-state";
import { RESOURCES } from "@/lib/resources";
import type { Brand } from "@/lib/types";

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

export async function deleteBrand(id: number, _prev: FormState) {
  return deleteResource(api, id, path);
}
