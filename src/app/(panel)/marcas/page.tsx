import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { LinkButton } from "@/components/ui/Button";
import DataTable, { type Column } from "@/components/ui/DataTable";
import FlashMessage from "@/components/ui/FlashMessage";
import Paginated from "@/components/ui/Paginated";
import RowActions from "@/components/ui/RowActions";
import SearchForm from "@/components/ui/SearchForm";
import { getPage } from "@/lib/api";
import { requirePageAccess } from "@/lib/auth";
import { readPageSize } from "@/lib/page-size";
import { listHref, parsePage, parseSearch, perPageParam } from "@/lib/params";
import { RESOURCES } from "@/lib/resources";
import type { Brand } from "@/lib/types";
import { deleteBrand } from "./actions";
import { createdColumn } from "@/components/ui/RecordInfo";

const { api, path } = RESOURCES.brands;

export const metadata = { title: "Marcas" };

export default async function BrandsPage({ searchParams }: PageProps<"/marcas">) {
  const section = await requirePageAccess(path);
  const { page, ok, q: qParam, per_page } = await searchParams;
  const q = parseSearch(qParam);
  const { perPage, defaultSize } = await readPageSize(per_page);
  const { items, meta } = await getPage<Brand>(api, parsePage(page), perPage, { q });

  const columns: Column<Brand>[] = [
    {
      header: "Nombre",
      cell: (b) => <Link href={`${path}/${b.id}`}>{b.name}</Link>,
    },
    {
      header: "Fabricante",
      cell: (b) => b.manufacturer_name,
    },
    createdColumn<Brand>(),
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
      <SearchForm
        action={path}
        name="q"
        label="Buscar"
        placeholder="p. ej. avene"
        defaultValue={q}
        hidden={{ per_page: perPageParam(perPage, defaultSize) }}
        clearHref={q ? listHref(path, { per_page: perPageParam(perPage, defaultSize) }) : undefined}
      />
      <Paginated meta={meta} basePath={path} query={{ q: q || undefined }} defaultSize={defaultSize}>
        <DataTable
          columns={columns}
          rows={items}
          rowKey={(b) => b.id}
          empty={q ? `No hay marcas que coincidan con «${q}».` : "Aún no hay marcas."}
        />
      </Paginated>
    </>
  );
}
