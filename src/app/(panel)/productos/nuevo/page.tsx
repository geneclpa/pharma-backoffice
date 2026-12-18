import PageHeader from "@/components/layout/PageHeader";
import { requirePageAccess } from "@/lib/auth";
import { RESOURCES } from "@/lib/resources";
import { saveProduct } from "../actions";
import { getBrandChoices } from "../brand-choices";
import ProductForm from "../ProductForm";

export const metadata = { title: "Nuevo producto" };

export default async function NewProductPage({ searchParams }: PageProps<"/productos/nuevo">) {
  await requirePageAccess(RESOURCES.products.path);
  const [{ options: brands, manufacturers }, { sku }] = await Promise.all([getBrandChoices(), searchParams]);

  return (
    <>
      <PageHeader title="Nuevo producto" />
      <ProductForm
        action={saveProduct.bind(null, null)}
        brands={brands}
        brandManufacturers={manufacturers}
        // Viene del control de SKU: ?sku=150001
        defaultSku={typeof sku === "string" ? sku : undefined}
      />
    </>
  );
}
