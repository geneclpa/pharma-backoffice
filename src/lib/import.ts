/**
 * Importación de fichas de producto desde ficheros .txt / .odt.
 * Las reglas deben coincidir con la API (FileParserService::isValidFileName).
 */

import { IMPORT_MAX_FILE_MB } from "./limits";

/** Motivo por el que un fichero no se puede importar, o null si vale. */
export function importFileProblem(file: File): string | null {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (extension !== "txt" && extension !== "odt") return "Solo ficheros .txt u .odt.";
  const sku = Number(/^(\d+)/.exec(file.name)?.[1] ?? 0);
  if (sku <= 150000) return "El nombre debe empezar por el SKU (un número mayor que 150000).";
  if (file.size > IMPORT_MAX_FILE_MB * 1024 * 1024) return `Pesa más de ${IMPORT_MAX_FILE_MB} MB.`;
  if (file.size === 0) return "El fichero está vacío.";
  return null;
}
