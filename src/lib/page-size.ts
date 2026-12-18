/**
 * Tamaño de página de un listado.
 *
 * Orden de preferencia:
 *   1. El de la dirección (?per_page=50), si es uno de los permitidos.
 *   2. El último elegido en el desplegable (cookie "page_size").
 *   3. El tamaño por defecto del listado.
 */

import "server-only";
import { cookies } from "next/headers";
import { DEFAULT_PAGE_SIZE, PAGE_SIZE_COOKIE } from "./limits";
import { parsePerPage, type ParamValue } from "./params";

/**
 * @param value       Valor de ?per_page en la dirección
 * @param listDefault Tamaño por defecto del listado (20, o 50 en Control de SKU)
 * @returns perPage:     tamaño a pedir a la API
 *          defaultSize: tamaño que no hace falta escribir en los enlaces
 *                       (el recordado o, si no hay, el del listado)
 */
export async function readPageSize(
  value: ParamValue,
  listDefault: number = DEFAULT_PAGE_SIZE,
): Promise<{ perPage: number; defaultSize: number }> {
  const saved = (await cookies()).get(PAGE_SIZE_COOKIE)?.value;
  const defaultSize = parsePerPage(saved, listDefault);
  return { perPage: parsePerPage(value, defaultSize), defaultSize };
}
