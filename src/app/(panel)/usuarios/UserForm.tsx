"use client";

import ApiForm from "@/components/ui/ApiForm";
import Field from "@/components/ui/Field";
import SelectField from "@/components/ui/SelectField";
import type { FormAction } from "@/lib/form-state";
import { RESOURCES } from "@/lib/resources";
import type { User } from "@/lib/types";
import { ROLE_HINT, ROLE_OPTIONS, USER_LIMITS } from "@/lib/users";
import PasswordFields from "./PasswordFields";

const ACTIVE_OPTIONS = [
  { value: "1", label: "Activo" },
  { value: "0", label: "Desactivado (no puede iniciar sesión)" },
];

type Props = {
  action: FormAction;
  /** Sin usuario = alta; con usuario = edición. */
  user?: User;
  /** El admin se está editando a sí mismo: no puede quitarse el acceso. */
  isSelf?: boolean;
};

export default function UserForm({ action, user, isSelf = false }: Props) {
  const isEdit = user !== undefined;
  const selfHint = "No puedes cambiar tu propio rol ni desactivarte.";

  return (
    <ApiForm action={action} cancelHref={RESOURCES.users.path}>
      {(errors) => (
        <>
          <Field
            label="Nombre"
            name="name"
            defaultValue={user?.name}
            error={errors.name}
            maxLength={USER_LIMITS.name}
            required
          />
          <Field
            label="Email"
            name="email"
            type="email"
            autoComplete="off"
            defaultValue={user?.email}
            error={errors.email}
            maxLength={USER_LIMITS.email}
            disabled={isEdit}
            hint={isEdit ? "El email no se puede cambiar." : "Con él iniciará sesión."}
            required
          />
          <SelectField
            label="Rol"
            name="role"
            options={ROLE_OPTIONS}
            defaultValue={user?.role ?? "user"}
            error={errors.role}
            disabled={isSelf}
            hint={isSelf ? selfHint : ROLE_HINT}
          />
          {isEdit && (
            <SelectField
              label="Estado"
              name="active"
              options={ACTIVE_OPTIONS}
              defaultValue={String(Number(user.active))}
              error={errors.active}
              disabled={isSelf}
            />
          )}
          {/* Los campos desactivados no se envían: mandamos sus valores aparte. */}
          {isSelf && (
            <>
              <input type="hidden" name="role" value="admin" />
              <input type="hidden" name="active" value="1" />
            </>
          )}
          {!isEdit && <PasswordFields errors={errors} />}
        </>
      )}
    </ApiForm>
  );
}
