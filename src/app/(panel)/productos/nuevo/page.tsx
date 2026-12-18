import PageHeader from "@/components/layout/PageHeader";
import { requirePageAccess } from "@/lib/auth";
import { getSelectOptions } from "@/lib/options";
import { RESOURCES } from "@/lib/resources";
import { saveProduct } from "../actions";
import ProductForm from "../ProductForm";

export const metadata = { title: "Nuevo producto" };

export default async function NewProductPage() {
  await requirePageAccess(RESOURCES.products.path);
  const brands = await getSelectOptions(RESOURCES.brands.api);

  return (
    <>
      <PageHeader title="Nuevo producto" />
      <ProductForm action={saveProduct.bind(null, null)} brands={brands} />
    </>
  );
}
