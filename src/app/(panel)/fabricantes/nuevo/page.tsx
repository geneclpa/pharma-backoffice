import PageHeader from "@/components/layout/PageHeader";
import { requirePageAccess } from "@/lib/auth";
import { RESOURCES } from "@/lib/resources";
import { saveManufacturer } from "../actions";
import ManufacturerForm from "../ManufacturerForm";

export const metadata = { title: "Nuevo fabricante" };

export default async function NewManufacturerPage() {
  await requirePageAccess(RESOURCES.manufacturers.path);

  return (
    <>
      <PageHeader title="Nuevo fabricante" />
      <ManufacturerForm action={saveManufacturer.bind(null, null)} />
    </>
  );
}
