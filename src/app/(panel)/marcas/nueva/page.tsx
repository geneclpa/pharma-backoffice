import PageHeader from "@/components/layout/PageHeader";
import { requirePageAccess } from "@/lib/auth";
import { RESOURCES } from "@/lib/resources";
import { saveBrand } from "../actions";
import BrandForm from "../BrandForm";
import { getManufacturerOptions } from "../options";

export const metadata = { title: "Nueva marca" };

export default async function NewBrandPage() {
  await requirePageAccess(RESOURCES.brands.path);
  const manufacturers = await getManufacturerOptions();

  return (
    <>
      <PageHeader title="Nueva marca" />
      <BrandForm action={saveBrand.bind(null, null)} manufacturers={manufacturers} />
    </>
  );
}
