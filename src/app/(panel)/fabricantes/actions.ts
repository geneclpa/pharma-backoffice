"use server";

import { deleteResource, readFields, readStatus, saveResource, stayOnEdit } from "@/lib/crud";
import type { FormState } from "@/lib/form-state";
import { RESOURCES } from "@/lib/resources";
import type { Manufacturer } from "@/lib/types";

const { api, path } = RESOURCES.manufacturers;
const FIELDS = ["name", "website", "short_description", "long_description"] as const;

/** Crea (id = null) o actualiza un fabricante. */
export async function saveManufacturer(id: number | null, _prev: FormState, formData: FormData) {
  const stayHref = stayOnEdit<Manufacturer>(formData, path, (saved) => saved.id);
  const body = { ...readFields(formData, FIELDS), ...readStatus(formData) };
  return saveResource(api, id, body, path, stayHref);
}

export async function deleteManufacturer(id: number, _prev: FormState) {
  return deleteResource(api, id, path);
}
