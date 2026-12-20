import { notFound } from "next/navigation";
import PageHeader from "@/components/layout/PageHeader";
import FlashMessage from "@/components/ui/FlashMessage";
import PageSection from "@/components/ui/PageSection";
import { getOne } from "@/lib/api";
import { getCurrentUser, requirePageAccess } from "@/lib/auth";
import { parseId } from "@/lib/params";
import { RESOURCES } from "@/lib/resources";
import type { User } from "@/lib/types";
import { changePassword, updateUser } from "../actions";
import PasswordForm from "../PasswordForm";
import UserForm from "../UserForm";
import RecordInfo from "@/components/ui/RecordInfo";

const { api, path } = RESOURCES.users;

export const metadata = { title: "Editar usuario" };

export default async function EditUserPage({ params, searchParams }: PageProps<"/usuarios/[id]">) {
  await requirePageAccess(path);
  const id = parseId((await params).id);
  if (id === null) notFound();

  const [user, me, { ok }] = await Promise.all([getOne<User>(`${api}/${id}`), getCurrentUser(), searchParams]);

  return (
    <>
      <PageHeader title={`Editar usuario: ${user.name}`} meta={<RecordInfo created_at={user.created_at} />} />
      <FlashMessage code={ok} />

      <PageSection title="Datos">
        <UserForm action={updateUser.bind(null, id)} user={user} isSelf={user.id === me.id} />
      </PageSection>

      <PageSection title="Cambiar contraseña">
        {/* key: tras cambiarla, el formulario se vacía. */}
        <PasswordForm key={String(ok)} action={changePassword.bind(null, id)} />
      </PageSection>
    </>
  );
}
