/**
 * Control de SKU: rango, estados y sus textos.
 */

import type { SkuStatus } from "./types";

/** Rango de SKU controlado (debe coincidir con la API). */
export const SKU_RANGE = { min: 150001, max: 999999 } as const;

/** Estados en el orden en que se muestran las pestañas. */
export const SKU_STATUSES: readonly SkuStatus[] = ["pending", "uploaded", "discarded"];

export const SKU_STATUS_INFO: Record<
  SkuStatus,
  { label: string; plural: string; tone: "warning" | "success" | "muted" }
> = {
  pending: { label: "Pendiente", plural: "Pendientes", tone: "warning" },
  uploaded: { label: "Subido", plural: "Subidos", tone: "success" },
  discarded: { label: "Descartado", plural: "Descartados", tone: "muted" },
};

/** Lee el estado de la URL (?status=uploaded). Si no es válido, "pending". */
export function parseSkuStatus(value: string | string[] | undefined): SkuStatus {
  const text = Array.isArray(value) ? value[0] : value;
  return SKU_STATUSES.find((status) => status === text) ?? "pending";
}
