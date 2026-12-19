import { notFound } from "next/navigation";
import PageHeader from "@/components/layout/PageHeader";
import FlashMessage from "@/components/ui/FlashMessage";
import { getOne } from "@/lib/api";
import { isAdminUser, requirePageAccess } from "@/lib/auth";
import { parseId } from "@/lib/params";
import { getSelectOptions } from "@/lib/options";
import { RESOURCES } from "@/lib/resources";
import type { Brand } from "@/lib/types";
import { saveBrand } from "../actions";
import BrandForm from "../BrandForm";
import RecordInfo from "@/components/ui/RecordInfo";
import { InheritedStatusNotice } from "@/components/ui/Status";

const { api, path } = RESOURCES.brands;

export const metadata = { title: "Editar marca" };

export default async function EditBrandPage({ params, searchParams }: PageProps<"/marcas/[id]">) {
  await requirePageAccess(path);
  const id = parseId((await params).id);
  if (id === null) notFound();

  // Todas las peticiones a la vez, para que la página cargue antes.
  const [brand, manufacturers, { ok }, isAdmin] = await Promise.all([
    getOne<Brand>(`${api}/${id}`),
    getSelectOptions(RESOURCES.manufacturers.api),
    searchParams,
    isAdminUser(),
  ]);

  return (
    <>
      <PageHeader title={`Editar marca: ${brand.name}`} meta={<RecordInfo {...brand} />} />
      <FlashMessage code={ok} />
      <InheritedStatusNotice record={brand} subject="esta marca" />
      <BrandForm
        // Tras "Guardar y seguir editando" el formulario se vuelve a crear con lo guardado.
        key={brand.updated_at}
        action={saveBrand.bind(null, id)}
        manufacturers={manufacturers}
        brand={brand}
        canChangeStatus={isAdmin}
      />
    </>
  );
}
