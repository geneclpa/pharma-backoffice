import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { LinkButton } from "@/components/ui/Button";
import DataTable, { type Column } from "@/components/ui/DataTable";
import FlashMessage from "@/components/ui/FlashMessage";
import Pagination from "@/components/ui/Pagination";
import RowActions from "@/components/ui/RowActions";
import { getPage } from "@/lib/api";
import { requirePageAccess } from "@/lib/auth";
import { parsePage } from "@/lib/params";
import { RESOURCES } from "@/lib/resources";
import type { Manufacturer } from "@/lib/types";
import { deleteManufacturer } from "./actions";

const { api, path } = RESOURCES.manufacturers;

export const metadata = { title: "Fabricantes" };

export default async function ManufacturersPage({ searchParams }: PageProps<"/fabricantes">) {
  const section = await requirePageAccess(path);
  const { page, ok } = await searchParams;
  const { items, meta } = await getPage<Manufacturer>(api, parsePage(page));

  const columns: Column<Manufacturer>[] = [
    {
      header: "Nombre",
      cell: (m) => <Link href={`${path}/${m.id}`}>{m.name}</Link>,
    },
    {
      header: "Sitio web",
      cell: (m) =>
        m.website ? (
          <a href={m.website} target="_blank" rel="noopener noreferrer">
            {m.website.replace(/^https?:\/\//, "")}
          </a>
        ) : (
          "—"
        ),
    },
    {
      header: "Acciones",
      align: "right",
      cell: (m) => (
        <RowActions
          editHref={`${path}/${m.id}`}
          deleteAction={deleteManufacturer.bind(null, m.id)}
          confirmMessage={`¿Eliminar el fabricante "${m.name}"?`}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={section.label}
        actions={<LinkButton href={`${path}/nuevo`}>Nuevo fabricante</LinkButton>}
      />
      <FlashMessage code={ok} />
      <DataTable columns={columns} rows={items} rowKey={(m) => m.id} empty="Aún no hay fabricantes." />
      <Pagination meta={meta} basePath={path} />
    </>
  );
}
