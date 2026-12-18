"use client";

import ApiForm from "@/components/ui/ApiForm";
import type { FormAction } from "@/lib/form-state";
import { RESOURCES } from "@/lib/resources";
import PasswordFields from "./PasswordFields";

/** Formulario aparte para poner una contraseña nueva. */
export default function PasswordForm({ action }: { action: FormAction }) {
  return (
    <ApiForm action={action} cancelHref={RESOURCES.users.path} submitLabel="Cambiar contraseña">
      {(errors) => <PasswordFields errors={errors} label="Contraseña nueva" />}
    </ApiForm>
  );
}
