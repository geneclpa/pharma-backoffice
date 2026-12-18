/**
 * Orden de los listados (?sort=campo&order=asc|desc).
 * Común a cualquier listado que la API permita ordenar.
 */

export type SortOrder = "asc" | "desc";

export type Sort<F extends string = string> = { field: F; order: SortOrder };

type ParamValue = string | string[] | undefined;

const first = (value: ParamValue) => (Array.isArray(value) ? value[0] : value);

/**
 * Lee el orden de la URL. Si falta o trae un campo no permitido,
 * se usa el orden por defecto (así la API nunca recibe valores raros).
 */
export function parseSort<F extends string>(
  sort: ParamValue,
  order: ParamValue,
  fields: readonly F[],
  fallback: Sort<F>,
): Sort<F> {
  const field = fields.find((f) => f === first(sort));
  if (!field) return fallback;
  return { field, order: first(order) === "desc" ? "desc" : "asc" };
}

/** Al pulsar una columna: si ya ordena por ella, invierte el sentido; si no, A-Z. */
export function nextSort<F extends string>(current: Sort<F>, field: F): Sort<F> {
  if (current.field !== field) return { field, order: "asc" };
  return { field, order: current.order === "asc" ? "desc" : "asc" };
}

/** Parámetros para la URL; el orden por defecto no se escribe (URL más limpia). */
export function sortParams(sort: Sort, fallback: Sort) {
  if (sort.field === fallback.field && sort.order === fallback.order) return {};
  return { sort: sort.field, order: sort.order };
}
