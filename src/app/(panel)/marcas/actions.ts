"use server";

import { deleteResource, readFields, saveResource } from "@/lib/crud";
import type { FormState } from "@/lib/form-state";
import { RESOURCES } from "@/lib/resources";

const { api, path } = RESOURCES.brands;
const FIELDS = ["manufacturer_id", "name", "short_description", "long_description"] as const;

/** Crea (id = null) o actualiza una marca. */
export async function saveBrand(id: number | null, _prev: FormState, formData: FormData) {
  const values = readFields(formData, FIELDS);
  const body = {
    ...values,
    manufacturer_id: values.manufacturer_id === null ? null : Number(values.manufacturer_id),
  };
  return saveResource(api, id, body, path);
}

export async function deleteBrand(id: number, _prev: FormState) {
  return deleteResource(api, id, path);
}
