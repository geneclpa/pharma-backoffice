import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { LinkButton } from "@/components/ui/Button";
import DataTable, { type Column } from "@/components/ui/DataTable";
import FlashMessage from "@/components/ui/FlashMessage";
import Paginated from "@/components/ui/Paginated";
import RowActions from "@/components/ui/RowActions";
import SearchForm from "@/components/ui/SearchForm";
import { getPage } from "@/lib/api";
import { isAdminUser, requirePageAccess } from "@/lib/auth";
import { readPageSize } from "@/lib/page-size";
import { listHref, parsePage, parseSearch, perPageParam } from "@/lib/params";
import { RESOURCES } from "@/lib/resources";
import type { Brand } from "@/lib/types";
import { deleteBrand } from "./actions";
import { createdColumn } from "@/components/ui/RecordInfo";
import { statusColumn } from "@/components/ui/Status";
import { parseStatus, statusFilter, statusWord } from "@/lib/status";

const { api, path } = RESOURCES.brands;

export const metadata = { title: "Marcas" };

export default async function BrandsPage({ searchParams }: PageProps<"/marcas">) {
  const section = await requirePageAccess(path);
  const canDelete = await isAdminUser();
  const { page, ok, q: qParam, active, per_page } = await searchParams;
  const q = parseSearch(qParam);
  const status = parseStatus(active);
  const filtered = Boolean(q || status);
  const { perPage, defaultSize } = await readPageSize(per_page);
  const { items, meta } = await getPage<Brand>(api, parsePage(page), perPage, { q, active: status });

  const columns: Column<Brand>[] = [
    {
      header: "Nombre",
      cell: (b) => <Link href={`${path}/${b.id}`}>{b.name}</Link>,
    },
    {
      header: "Fabricante",
      cell: (b) => b.manufacturer_name,
    },
    statusColumn<Brand>("as"),
    createdColumn<Brand>(),
    {
      header: "Acciones",
      align: "right",
      cell: (b) => (
        <RowActions
          editHref={`${path}/${b.id}`}
          deleteAction={canDelete ? deleteBrand.bind(null, b.id) : undefined}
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
        // Se puede filtrar solo por estado, sin escribir nada.
        required={false}
        filters={[statusFilter(status, "as")]}
        clearHref={filtered ? listHref(path, { per_page: perPageParam(perPage, defaultSize) }) : undefined}
      />
      <Paginated meta={meta} basePath={path} query={{ q: q || undefined, active: status }} defaultSize={defaultSize}>
        <DataTable
          columns={columns}
          rows={items}
          rowKey={(b) => b.id}
          empty={
            filtered
              ? `No hay marcas${statusWord(status, "as")}${q ? ` que coincidan con «${q}»` : ""}.`
              : "Aún no hay marcas."
          }
        />
      </Paginated>
    </>
  );
}
