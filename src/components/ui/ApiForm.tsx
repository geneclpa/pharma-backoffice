"use client";
/**
 * Formulario común para crear y editar.
 *
 * Se encarga de lo que todos los formularios tienen en común:
 * enviar a la acción de servidor, mostrar "Guardando…", enseñar los
 * errores de la API y los botones Guardar / Cancelar.
 * Cada sección solo define sus campos.
 */

import { startTransition, useActionState, type FormEvent, type ReactNode } from "react";
import { EMPTY_FORM_STATE, type FormAction } from "@/lib/form-state";
import Alert from "./Alert";
import Button, { LinkButton } from "./Button";
import styles from "./ApiForm.module.css";

type Props = {
  action: FormAction;
  /** A dónde vuelve "Cancelar". */
  cancelHref: string;
  submitLabel?: string;
  /** Recibe los errores por campo para pintarlos junto a cada uno. */
  children: (errors: Record<string, string>) => ReactNode;
};

export default function ApiForm({ action, cancelHref, submitLabel = "Guardar", children }: Props) {
  const [state, formAction, pending] = useActionState(action, EMPTY_FORM_STATE);

  // Enviamos "a mano" para que React no vacíe el formulario si hay errores.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form} noValidate>
      {state.message && <Alert>{state.message}</Alert>}

      {children(state.errors ?? {})}

      <div className={styles.footer}>
        <LinkButton href={cancelHref} variant="secondary">
          Cancelar
        </LinkButton>
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
