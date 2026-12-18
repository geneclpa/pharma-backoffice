import PageHeader from "@/components/layout/PageHeader";
import { requirePageAccess } from "@/lib/auth";
import { getSelectOptions } from "@/lib/options";
import { RESOURCES } from "@/lib/resources";
import ImportForm from "./ImportForm";

export const metadata = { title: "Importar productos" };

export default async function ImportProductsPage() {
  await requirePageAccess(RESOURCES.products.path);
  const brands = await getSelectOptions(RESOURCES.brands.api);

  return (
    <>
      <PageHeader
        title="Importar productos"
        description="Crea o actualiza fichas desde ficheros .txt u .odt cuyo nombre empieza por el SKU (p. ej. 164238_NOMBRE.odt). Si el SKU ya existe, se actualiza."
      />
      <ImportForm brands={brands} />
    </>
  );
}
