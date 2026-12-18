import "server-only";
import type { SelectOption } from "@/components/ui/SelectField";
import { getAll } from "@/lib/api";
import { RESOURCES } from "@/lib/resources";
import type { Brand } from "@/lib/types";

/** Fabricante de cada marca, por id de marca. */
export type BrandManufacturers = Record<number, string>;

/**
 * Marcas para el desplegable del producto y el fabricante de cada una
 * (para mostrarlo al elegir la marca).
 */
export async function getBrandChoices(): Promise<{
  options: SelectOption[];
  manufacturers: BrandManufacturers;
}> {
  const brands = await getAll<Brand>(RESOURCES.brands.api);
  return {
    options: brands
      .map((brand) => ({ value: brand.id, label: brand.name }))
      .sort((a, b) => a.label.localeCompare(b.label, "es")),
    manufacturers: Object.fromEntries(brands.map((brand) => [brand.id, brand.manufacturer_name])),
  };
}
