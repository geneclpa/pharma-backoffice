"use server";

import { deleteResource, readFields, saveResource } from "@/lib/crud";
import type { FormState } from "@/lib/form-state";
import { RESOURCES } from "@/lib/resources";

const { api, path } = RESOURCES.manufacturers;
const FIELDS = ["name", "website", "short_description", "long_description"] as const;

/** Crea (id = null) o actualiza un fabricante. */
export async function saveManufacturer(id: number | null, _prev: FormState, formData: FormData) {
  return saveResource(api, id, readFields(formData, FIELDS), path);
}

export async function deleteManufacturer(id: number, _prev: FormState) {
  return deleteResource(api, id, path);
}
