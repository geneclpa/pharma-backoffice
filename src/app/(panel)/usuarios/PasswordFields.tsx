"use client";

import Field from "@/components/ui/Field";
import { USER_LIMITS } from "@/lib/users";

/** Contraseña + repetición (alta de usuario y cambio de contraseña). */
export default function PasswordFields({ errors, label = "Contraseña" }: { errors: Record<string, string>; label?: string }) {
  return (
    <>
      <Field
        label={label}
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={USER_LIMITS.passwordMin}
        hint={`Al menos ${USER_LIMITS.passwordMin} caracteres.`}
        error={errors.password}
        required
      />
      <Field
        label="Repite la contraseña"
        name="password_confirm"
        type="password"
        autoComplete="new-password"
        error={errors.password_confirm}
        required
      />
    </>
  );
}
