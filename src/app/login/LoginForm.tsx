"use client";
/**
 * Formulario de login.
 *
 * "use client" hace que este componente funcione en el navegador, para
 * poder mostrar "Entrando…" y los errores sin recargar la página.
 * El envío lo procesa la acción `login`, que corre en el servidor.
 */

import { useActionState } from "react";
import { login, type LoginState } from "@/app/actions/auth";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import styles from "./login.module.css";

const initialState: LoginState = {};

export default function LoginForm() {
  // state: lo que devolvió la acción · pending: true mientras espera
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <form action={formAction} className={styles.form}>
      <Field
        label="Email"
        type="email"
        name="email"
        autoComplete="username"
        defaultValue={state.email}
        required
        autoFocus
      />
      <Field
        label="Contraseña"
        type="password"
        name="password"
        autoComplete="current-password"
        required
      />

      <label className={styles.remember}>
        <input type="checkbox" name="remember" defaultChecked={state.remember} />
        <span>
          Mantener la sesión iniciada
          <small className={styles.rememberHint}>Durante 30 días. No lo marques en un ordenador compartido.</small>
        </span>
      </label>

      {state.error && <Alert>{state.error}</Alert>}

      <Button type="submit" block disabled={pending}>
        {pending ? "Entrando…" : "Entrar"}
      </Button>
    </form>
  );
}
