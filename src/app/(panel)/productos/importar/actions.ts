"use server";

import { ApiError, api } from "@/lib/api";
import type { ImportResult } from "@/lib/types";

/**
 * Importa un fichero en la API. Devuelve su resultado, o el motivo si la
 * API rechazó la petición (p. ej. marca no válida).
 */
export async function importProductFile(
  brandId: number,
  fileName: string,
  content: string,
): Promise<{ result?: ImportResult; error?: string }> {
  try {
    const { data } = await api.post<ImportResult>("/api/v1/products/import", {
      brand_id: brandId,
      file_name: fileName,
      content,
    });
    return { result: data };
  } catch (error) {
    if (error instanceof ApiError) {
      const details = error.details ? Object.values(error.details).join(" ") : "";
      return { error: details || error.message };
    }
    throw error;
  }
}
