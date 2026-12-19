import { notFound } from "next/navigation";
import PageHeader from "@/components/layout/PageHeader";
import FlashMessage from "@/components/ui/FlashMessage";
import { getOne } from "@/lib/api";
import { isAdminUser, requirePageAccess } from "@/lib/auth";
import { parseId } from "@/lib/params";
import { RESOURCES } from "@/lib/resources";
import type { Manufacturer } from "@/lib/types";
import { saveManufacturer } from "../actions";
import ManufacturerForm from "../ManufacturerForm";
import RecordInfo from "@/components/ui/RecordInfo";

const { api, path } = RESOURCES.manufacturers;

export const metadata = { title: "Editar fabricante" };

export default async function EditManufacturerPage({ params, searchParams }: PageProps<"/fabricantes/[id]">) {
  await requirePageAccess(path);
  const id = parseId((await params).id);
  if (id === null) notFound();

  const [manufacturer, { ok }, isAdmin] = await Promise.all([
    getOne<Manufacturer>(`${api}/${id}`),
    searchParams,
    isAdminUser(),
  ]);

  return (
    <>
      <PageHeader title={`Editar fabricante: ${manufacturer.name}`} meta={<RecordInfo {...manufacturer} />} />
      <FlashMessage code={ok} />
      <ManufacturerForm
        // Tras "Guardar y seguir editando" el formulario se vuelve a crear con
        // lo guardado (p. ej. las descripciones tal como las limpió la API).
        key={manufacturer.updated_at}
        action={saveManufacturer.bind(null, id)}
        manufacturer={manufacturer}
        canChangeStatus={isAdmin}
      />
    </>
  );
}
