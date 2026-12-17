import "server-only";
import type { SelectOption } from "@/components/ui/SelectField";
import { getAll } from "@/lib/api";
import { RESOURCES } from "@/lib/resources";
import type { Manufacturer } from "@/lib/types";

/** Todos los fabricantes como opciones del desplegable, por orden alfabético. */
export async function getManufacturerOptions(): Promise<SelectOption[]> {
  const manufacturers = await getAll<Manufacturer>(RESOURCES.manufacturers.api);
  return manufacturers
    .map((m) => ({ value: m.id, label: m.name }))
    .sort((a, b) => a.label.localeCompare(b.label, "es"));
}
