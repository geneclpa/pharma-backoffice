/**
 * Estado activo/inactivo de productos, marcas y fabricantes.
 *
 * Cada elemento guarda su propio estado, pero el de arriba manda: un producto
 * solo está activo de verdad si lo están también su marca y su fabricante.
 */

import type { ParamValue } from "./params";

/** Datos de estado que traen los elementos de la API. */
export type WithStatus = {
  /** Estado propio: 1 = activo, 0 = inactivo. */
  active: number;
  /** Estado real, contando el de su marca y su fabricante. */
  effective_active: number;
  /** Estado de su marca (solo en productos). */
  brand_active?: number;
  /** Estado de su fabricante (en productos y marcas). */
  manufacturer_active?: number;
};

/** Terminación de las palabras: "os" (productos activos) o "as" (marcas activas). */
export type Ending = "os" | "as";

/** Filtro de la URL (?active=1|0). undefined = todos. */
export type StatusFilter = "1" | "0" | undefined;

export const isActive = (value: number) => Number(value) === 1;
/** undefined (dato que no aplica, p. ej. la marca de una marca) no cuenta como inactivo. */
export const isInactive = (value: number | undefined) => value !== undefined && !isActive(value);

/** Lee ?active= de la URL; cualquier otro valor cuenta como "todos". */
export function parseStatus(value: ParamValue): StatusFilter {
  return value === "1" || value === "0" ? value : undefined;
}

/** Para los textos: " activos", " inactivos" o "" si no se filtra. */
export function statusWord(status: StatusFilter, ending: Ending): string {
  if (status === undefined) return "";
  return status === "1" ? ` activ${ending}` : ` inactiv${ending}`;
}

/** Desplegable "Estado" para los filtros de SearchForm. */
export function statusFilter(status: StatusFilter, ending: Ending) {
  return {
    name: "active",
    label: "Estado",
    options: [
      { value: "1", label: `Activ${ending}` },
      { value: "0", label: `Inactiv${ending}` },
    ],
    allLabel: `Tod${ending}`,
    defaultValue: status,
  };
}
