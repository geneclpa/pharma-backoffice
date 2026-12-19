import PageHeader from "@/components/layout/PageHeader";
import { requirePageAccess } from "@/lib/auth";
import { getNavItem } from "@/lib/navigation";
import { getSelectOptions } from "@/lib/options";
import { RESOURCES } from "@/lib/resources";
import ImportForm from "./ImportForm";

const section = getNavItem("/productos/importar");

export const metadata = { title: section.label };

export default async function ImportProductsPage() {
  await requirePageAccess(section.href);
  const brands = await getSelectOptions(RESOURCES.brands.api);

  return (
    <>
      <PageHeader
        title={section.label}
        description="Crea o actualiza fichas desde ficheros .txt u .odt cuyo nombre empieza por el SKU (p. ej. 164238_NOMBRE.odt). Si el SKU ya existe, se actualiza."
      />
      <ImportForm brands={brands} />
    </>
  );
}
