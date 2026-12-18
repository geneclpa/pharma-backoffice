import "server-only";
import type { SelectOption } from "@/components/ui/SelectField";
import { getAll } from "./api";

/**
 * Todos los elementos de un listado como opciones de un desplegable
 * (se ve el nombre, se envía el id), por orden alfabético.
 */
export async function getSelectOptions(apiPath: string): Promise<SelectOption[]> {
  const items = await getAll<{ id: number; name: string }>(apiPath);
  return items
    .map((item) => ({ value: item.id, label: item.name }))
    .sort((a, b) => a.label.localeCompare(b.label, "es"));
}
