import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import Badge from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import DataTable, { type Column } from "@/components/ui/DataTable";
import FlashMessage from "@/components/ui/FlashMessage";
import Paginated from "@/components/ui/Paginated";
import RowActions from "@/components/ui/RowActions";
import { getPage } from "@/lib/api";
import { getCurrentUser, requirePageAccess } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { readPageSize } from "@/lib/page-size";
import { parsePage } from "@/lib/params";
import { RESOURCES, editHref } from "@/lib/resources";
import type { User } from "@/lib/types";
import { ROLE_LABELS } from "@/lib/users";
import { createdColumn } from "@/components/ui/RecordInfo";

const { api, path } = RESOURCES.users;

export const metadata = { title: "Usuarios" };

export default async function UsersPage({ searchParams }: PageProps<"/usuarios">) {
  const section = await requirePageAccess(path);
  const { page, ok, per_page } = await searchParams;
  const { perPage, defaultSize } = await readPageSize(per_page);
  const [me, { items, meta }] = await Promise.all([getCurrentUser(), getPage<User>(api, parsePage(page), perPage)]);

  const columns: Column<User>[] = [
    {
      header: "Nombre",
      cell: (u) => (
        <>
          <Link href={editHref(path, u.id)}>{u.name}</Link>
          {u.id === me.id && " (tú)"}
        </>
      ),
    },
    { header: "Email", cell: (u) => u.email },
    { header: "Rol", cell: (u) => ROLE_LABELS[u.role] },
    {
      header: "Estado",
      cell: (u) =>
        Number(u.active) === 1 ? <Badge tone="success">Activo</Badge> : <Badge tone="muted">Desactivado</Badge>,
    },
    createdColumn<User>(),
    { header: "Último acceso", cell: (u) => (u.last_login ? formatDateTime(u.last_login) : "Nunca") },
    // Los usuarios no se borran: se desactivan (así se conserva su historial).
    { header: "Acciones", align: "right", cell: (u) => <RowActions editHref={editHref(path, u.id)} /> },
  ];

  return (
    <>
      <PageHeader
        title={section.label}
        description="Los usuarios no se eliminan: desactívalos para que no puedan iniciar sesión."
        actions={<LinkButton href={`${path}/nuevo`}>Nuevo usuario</LinkButton>}
      />
      <FlashMessage code={ok} />
      <Paginated meta={meta} basePath={path} defaultSize={defaultSize}>
        <DataTable columns={columns} rows={items} rowKey={(u) => u.id} empty="Aún no hay usuarios." />
      </Paginated>
    </>
  );
}
