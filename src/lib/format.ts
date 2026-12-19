/**
 * Formato de números y fechas en español, igual en todo el panel.
 */

/** 849395 → "849.395" */
export function formatNumber(value: number, maxDecimals = 0): string {
  return value.toLocaleString("es-ES", { maximumFractionDigits: maxDecimals });
}

/**
 * Fecha de la API ("2026-08-22 16:43:07") → "22/08/2026, 16:43".
 * Si falta, un guion.
 */
export function formatDateTime(value: string | null | undefined): string {
  return formatApiDate(value, true);
}

/** Fecha de la API ("2026-08-22 16:43:07") → "22/08/2026". Si falta, un guion. */
export function formatDate(value: string | null | undefined): string {
  return formatApiDate(value, false);
}

function formatApiDate(value: string | null | undefined, withTime: boolean): string {
  if (!value) return "—";
  const date = new Date(value.replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...(withTime && { hour: "2-digit", minute: "2-digit" }),
  });
}

/** Cantidad con su palabra, p. ej. "1 marca" o "129 marcas". */
export function countOf(count: number, singular: string, plural: string): string {
  return `${formatNumber(count)} ${count === 1 ? singular : plural}`;
}
