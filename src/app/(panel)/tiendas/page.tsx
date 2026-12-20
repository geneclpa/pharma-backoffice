import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import Badge from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import DataTable, { type Column } from "@/components/ui/DataTable";
import FlashMessage from "@/components/ui/FlashMessage";
import Paginated from "@/components/ui/Paginated";
import { createdColumn } from "@/components/ui/RecordInfo";
import RowActions from "@/components/ui/RowActions";
import { getPage } from "@/lib/api";
import { requirePageAccess } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { readPageSize } from "@/lib/page-size";
import { parsePage } from "@/lib/params";
import { RESOURCES, editHref } from "@/lib/resources";
import { isActive } from "@/lib/status";
import type { Shop } from "@/lib/types";
import { deleteShop } from "./actions";

const { api, path } = RESOURCES.shops;

export const metadata = { title: "Tiendas" };

export default async function ShopsPage({ searchParams }: PageProps<"/tiendas">) {
  const section = await requirePageAccess(path);
  const { page, ok, per_page } = await searchParams;
  const { perPage, defaultSize } = await readPageSize(per_page);
  const { items, meta } = await getPage<Shop>(api, parsePage(page), perPage);

  const columns: Column<Shop>[] = [
    { header: "Nombre", cell: (s) => <Link href={editHref(path, s.id)}>{s.name}</Link> },
    {
      header: "Dirección web",
      cell: (s) =>
        s.url ? (
          <a href={s.url} target="_blank" rel="noopener noreferrer">
            {s.url.replace(/^https?:\/\//, "")}
          </a>
        ) : (
          "—"
        ),
    },
    { header: "Clave", cell: (s) => `…${s.key_hint}` },
    {
      header: "Estado",
      cell: (s) => (isActive(s.active) ? <Badge tone="success">Activa</Badge> : <Badge tone="muted">Inactiva</Badge>),
    },
    { header: "Último uso", cell: (s) => (s.last_used_at ? formatDateTime(s.last_used_at) : "Nunca") },
    createdColumn<Shop>(),
    {
      header: "Acciones",
      align: "right",
      cell: (s) => (
        <RowActions
          editHref={editHref(path, s.id)}
          deleteAction={deleteShop.bind(null, s.id)}
          confirmMessage={`¿Eliminar la tienda "${s.name}"? Su clave dejará de funcionar para siempre. Si solo quieres pausarla, desactívala.`}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={section.label}
        description="Cada tienda lee el catálogo con su propia clave, que solo sirve para consultar."
        actions={<LinkButton href={`${path}/nueva`}>Nueva tienda</LinkButton>}
      />
      <FlashMessage code={ok} />
      <Paginated meta={meta} basePath={path} defaultSize={defaultSize}>
        <DataTable columns={columns} rows={items} rowKey={(s) => s.id} empty="Aún no hay tiendas." />
      </Paginated>
    </>
  );
}
