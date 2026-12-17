import { notFound } from "next/navigation";
import PageHeader from "@/components/layout/PageHeader";
import { getOne } from "@/lib/api";
import { requirePageAccess } from "@/lib/auth";
import { parseId } from "@/lib/params";
import { RESOURCES } from "@/lib/resources";
import type { Manufacturer } from "@/lib/types";
import { saveManufacturer } from "../actions";
import ManufacturerForm from "../ManufacturerForm";

const { api, path } = RESOURCES.manufacturers;

export const metadata = { title: "Editar fabricante" };

export default async function EditManufacturerPage({ params }: PageProps<"/fabricantes/[id]">) {
  await requirePageAccess(path);
  const id = parseId((await params).id);
  if (id === null) notFound();

  const manufacturer = await getOne<Manufacturer>(`${api}/${id}`);

  return (
    <>
      <PageHeader title={`Editar fabricante: ${manufacturer.name}`} />
      <ManufacturerForm action={saveManufacturer.bind(null, id)} manufacturer={manufacturer} />
    </>
  );
}
