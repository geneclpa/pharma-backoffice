import PageHeader from "@/components/layout/PageHeader";
import { requirePageAccess } from "@/lib/auth";
import { RESOURCES } from "@/lib/resources";
import { createUser } from "../actions";
import UserForm from "../UserForm";

export const metadata = { title: "Nuevo usuario" };

export default async function NewUserPage() {
  await requirePageAccess(RESOURCES.users.path);

  return (
    <>
      <PageHeader title="Nuevo usuario" />
      <UserForm action={createUser} />
    </>
  );
}
