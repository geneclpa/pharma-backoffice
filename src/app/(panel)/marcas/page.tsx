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
import type { Brand } from "@/lib/types";
import { deleteBrand } from "./actions";

const { api, path } = RESOURCES.brands;

export const metadata = { title: "Marcas" };

export default async function BrandsPage({ searchParams }: PageProps<"/marcas">) {
  const section = await requirePageAccess(path);
  const { page, ok } = await searchParams;
  const { items, meta } = await getPage<Brand>(api, parsePage(page));

  const columns: Column<Brand>[] = [
    {
      header: "Nombre",
      cell: (b) => <Link href={`${path}/${b.id}`}>{b.name}</Link>,
    },
    {
      header: "Fabricante",
      cell: (b) => b.manufacturer_name,
    },
    {
      header: "Acciones",
      align: "right",
      cell: (b) => (
        <RowActions
          editHref={`${path}/${b.id}`}
          deleteAction={deleteBrand.bind(null, b.id)}
          confirmMessage={`¿Eliminar la marca "${b.name}"?`}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={section.label}
        actions={<LinkButton href={`${path}/nueva`}>Nueva marca</LinkButton>}
      />
      <FlashMessage code={ok} />
      <DataTable columns={columns} rows={items} rowKey={(b) => b.id} empty="Aún no hay marcas." />
      <Pagination meta={meta} basePath={path} />
    </>
  );
}
