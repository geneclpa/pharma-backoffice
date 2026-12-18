import { notFound } from "next/navigation";
import PageHeader from "@/components/layout/PageHeader";
import FlashMessage from "@/components/ui/FlashMessage";
import { getOne } from "@/lib/api";
import { getCurrentUser, requirePageAccess } from "@/lib/auth";
import { parseId } from "@/lib/params";
import { RESOURCES } from "@/lib/resources";
import type { User } from "@/lib/types";
import { changePassword, updateUser } from "../actions";
import PasswordForm from "../PasswordForm";
import UserForm from "../UserForm";
import styles from "../usuarios.module.css";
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

      <section className={styles.block}>
        <h2 className={styles.blockTitle}>Datos</h2>
        <UserForm action={updateUser.bind(null, id)} user={user} isSelf={user.id === me.id} />
      </section>

      <section className={styles.block}>
        <h2 className={styles.blockTitle}>Cambiar contraseña</h2>
        {/* key: tras cambiarla, el formulario se vacía. */}
        <PasswordForm key={String(ok)} action={changePassword.bind(null, id)} />
      </section>
    </>
  );
}
