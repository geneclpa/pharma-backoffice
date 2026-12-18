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
import type { Manufacturer } from "@/lib/types";
import { deleteManufacturer } from "./actions";
import { createdColumn } from "@/components/ui/RecordInfo";

const { api, path } = RESOURCES.manufacturers;

export const metadata = { title: "Fabricantes" };

export default async function ManufacturersPage({ searchParams }: PageProps<"/fabricantes">) {
  const section = await requirePageAccess(path);
  const { page, ok, q: qParam, per_page } = await searchParams;
  const q = parseSearch(qParam);
  const { perPage, defaultSize } = await readPageSize(per_page);
  const { items, meta } = await getPage<Manufacturer>(api, parsePage(page), perPage, { q });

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
    createdColumn<Manufacturer>(),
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
      <SearchForm
        action={path}
        name="q"
        label="Buscar"
        placeholder="p. ej. pierre fabre"
        defaultValue={q}
        hidden={{ per_page: perPageParam(perPage, defaultSize) }}
        clearHref={q ? listHref(path, { per_page: perPageParam(perPage, defaultSize) }) : undefined}
      />
      <Paginated meta={meta} basePath={path} query={{ q: q || undefined }} defaultSize={defaultSize}>
        <DataTable
          columns={columns}
          rows={items}
          rowKey={(m) => m.id}
          empty={q ? `No hay fabricantes que coincidan con «${q}».` : "Aún no hay fabricantes."}
        />
      </Paginated>
    </>
  );
}
