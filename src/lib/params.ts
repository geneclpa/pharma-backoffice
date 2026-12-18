/**
 * Lectura segura de valores que llegan en la URL.
 */

type ParamValue = string | string[] | undefined;

function toPositiveInt(value: ParamValue): number | null {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(n) && n > 0 ? n : null;
}

/** Número de página (?page=3). Si falta o no es válido, 1. */
export function parsePage(value: ParamValue): number {
  return toPositiveInt(value) ?? 1;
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
