import { notFound } from "next/navigation";
import PageHeader from "@/components/layout/PageHeader";
import { getOne } from "@/lib/api";
import { requirePageAccess } from "@/lib/auth";
import { parseId } from "@/lib/params";
import { RESOURCES } from "@/lib/resources";
import type { Brand } from "@/lib/types";
import { saveBrand } from "../actions";
import BrandForm from "../BrandForm";
import { getManufacturerOptions } from "../options";

const { api, path } = RESOURCES.brands;

export const metadata = { title: "Editar marca" };

export default async function EditBrandPage({ params }: PageProps<"/marcas/[id]">) {
  await requirePageAccess(path);
  const id = parseId((await params).id);
  if (id === null) notFound();

  // Las dos peticiones a la vez, para que la página cargue antes.
  const [brand, manufacturers] = await Promise.all([
    getOne<Brand>(`${api}/${id}`),
    getManufacturerOptions(),
  ]);

  return (
    <>
      <PageHeader title={`Editar marca: ${brand.name}`} />
      <BrandForm action={saveBrand.bind(null, id)} manufacturers={manufacturers} brand={brand} />
    </>
  );
}
