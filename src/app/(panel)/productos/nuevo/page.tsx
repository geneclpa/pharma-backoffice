import PageHeader from "@/components/layout/PageHeader";
import { requirePageAccess } from "@/lib/auth";
import { getSelectOptions } from "@/lib/options";
import { RESOURCES } from "@/lib/resources";
import { saveProduct } from "../actions";
import ProductForm from "../ProductForm";

export const metadata = { title: "Nuevo producto" };

export default async function NewProductPage({ searchParams }: PageProps<"/productos/nuevo">) {
  await requirePageAccess(RESOURCES.products.path);
  const [brands, { sku }] = await Promise.all([getSelectOptions(RESOURCES.brands.api), searchParams]);

  return (
    <>
      <PageHeader title="Nuevo producto" />
      <ProductForm
        action={saveProduct.bind(null, null)}
        brands={brands}
        // Viene del control de SKU: ?sku=150001
        defaultSku={typeof sku === "string" ? sku : undefined}
      />
    </>
  );
}
