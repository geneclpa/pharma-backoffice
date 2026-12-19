"use client";

import { useState } from "react";
import Field from "@/components/ui/Field";
import { PASSWORD_MISMATCH, USER_LIMITS } from "@/lib/users";

/**
 * Contraseña + repetición (alta de usuario y cambio de contraseña).
 * Mientras se escribe la repetición, indica si las dos coinciden.
 */
export default function PasswordFields({ errors, label = "Contraseña" }: { errors: Record<string, string>; label?: string }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  // Sin repetición escrita no se avisa: solo se muestra el error al guardar.
  const started = confirm !== "";
  const matches = password === confirm;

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
        onChange={(event) => setPassword(event.target.value)}
        required
      />
      <Field
        label="Repite la contraseña"
        name="password_confirm"
        type="password"
        autoComplete="new-password"
        error={started ? (matches ? undefined : PASSWORD_MISMATCH) : errors.password_confirm}
        success={started && matches ? "Las contraseñas coinciden." : undefined}
        onChange={(event) => setConfirm(event.target.value)}
        required
      />
    </>
  );
}
