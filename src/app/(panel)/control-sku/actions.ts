"use server";
/**
 * Acciones del control de SKU (solo admin; la API también lo comprueba).
 */

import { api } from "@/lib/api";
import { readFields, resourceUrl, runAction } from "@/lib/crud";
import type { FormState } from "@/lib/form-state";
import { listHref } from "@/lib/params";
import { RESOURCES } from "@/lib/resources";

const { api: apiPath, path } = RESOURCES.skuControl;

/** Tras la acción se vuelve a la ficha del SKU con el mensaje de éxito. */
const backTo = (sku: number, ok: string) => listHref(path, { sku, ok });

/** Marca un SKU pendiente como descartado, con una nota opcional. */
export async function discardSku(sku: number, _prev: FormState, formData: FormData): Promise<FormState> {
  const { notes } = readFields(formData, ["notes"]);
  return runAction(() => api.put(`${resourceUrl(apiPath, sku)}/discard`, { notes }), backTo(sku, "descartado"));
}

/** Devuelve a pendiente un SKU descartado. */
export async function restoreSku(sku: number, _prev: FormState): Promise<FormState> {
  return runAction(() => api.put(`${resourceUrl(apiPath, sku)}/restore`, {}), backTo(sku, "recuperado"));
}
