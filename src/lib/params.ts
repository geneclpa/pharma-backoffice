/**
 * Lectura segura de valores que llegan en la URL.
 */

import { DEFAULT_PAGE_SIZE, PAGE_SIZES, SEARCH_MAX } from "./limits";
import { LIST_PATHS, SHOW_ALL_PARAM } from "./resources";

export type ParamValue = string | string[] | undefined;

function toPositiveInt(value: ParamValue): number | null {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(n) && n > 0 ? n : null;
}

/** Número de página (?page=3). Si falta o no es válido, 1. */
export function parsePage(value: ParamValue): number {
  return toPositiveInt(value) ?? 1;
}

/** Elementos por página (?per_page=50). Solo valores de PAGE_SIZES; si no, el de por defecto. */
export function parsePerPage(value: ParamValue, fallback: number = DEFAULT_PAGE_SIZE): number {
  const n = toPositiveInt(value);
  return n !== null && (PAGE_SIZES as readonly number[]).includes(n) ? n : fallback;
}

/** per_page para la URL: no se escribe si es el valor por defecto (URL más limpia). */
export function perPageParam(perPage: number, fallback: number = DEFAULT_PAGE_SIZE): string | undefined {
  return perPage === fallback ? undefined : String(perPage);
}

/** Texto de búsqueda (?q=klorane). Sin espacios sobrantes y como mucho SEARCH_MAX caracteres. */
export function parseSearch(value: ParamValue): string {
  const text = Array.isArray(value) ? value[0] : value;
  return (text ?? "").trim().slice(0, SEARCH_MAX);
}

/** Id de un recurso (/fabricantes/7). null si no es válido. */
export function parseId(value: ParamValue): number | null {
  return toPositiveInt(value);
}

/** Texto de un segmento de la URL (p. ej. un SKU), decodificado si hace falta. */
export function parseSegment(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value; // "%" suelto u otro valor que no se puede decodificar
  }
}

/**
 * Dirección de una página del panel con sus parámetros,
 * p. ej. listHref("/productos", { page: 2, sort: "sku" }) → "/productos?page=2&sort=sku".
 * Omite los vacíos y la página 1. Un listado sin parámetros lleva la marca
 * SHOW_ALL_PARAM ("/productos?todos=1"), para mostrarlo entero en lugar de
 * recuperar la búsqueda recordada.
 */
export function listHref(basePath: string, params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "" || (key === "page" && Number(value) === 1)) continue;
    search.set(key, String(value));
  }
  const query = search.toString();
  if (query) return `${basePath}?${query}`;
  return LIST_PATHS.includes(basePath) ? `${basePath}?${SHOW_ALL_PARAM}=1` : basePath;
}
