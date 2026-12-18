import PageHeader from "@/components/layout/PageHeader";
import { requirePageAccess } from "@/lib/auth";
import { getSelectOptions } from "@/lib/options";
import { RESOURCES } from "@/lib/resources";
import { saveBrand } from "../actions";
import BrandForm from "../BrandForm";

export const metadata = { title: "Nueva marca" };

export default async function NewBrandPage() {
  await requirePageAccess(RESOURCES.brands.path);
  const manufacturers = await getSelectOptions(RESOURCES.manufacturers.api);

  return (
    <>
      <PageHeader title="Nueva marca" />
      <BrandForm action={saveBrand.bind(null, null)} manufacturers={manufacturers} />
    </>
  );
}
