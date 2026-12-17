"use client";
/**
 * Botón "Eliminar" que pide confirmación y, si la API lo rechaza
 * (p. ej. un fabricante con marcas), muestra el motivo con una ✕ para cerrarlo.
 */

import { useActionState, useState, type FormEvent } from "react";
import { EMPTY_FORM_STATE, type FormState } from "@/lib/form-state";
import Button from "./Button";
import styles from "./DeleteButton.module.css";

type Props = {
  /** Acción de servidor que borra (con el id ya incluido). */
  action: (prev: FormState) => Promise<FormState>;
  /** Pregunta de confirmación, p. ej. '¿Eliminar el fabricante "Aboca"?' */
  confirmMessage: string;
};

export default function DeleteButton({ action, confirmMessage }: Props) {
  const [state, formAction, pending] = useActionState(action, EMPTY_FORM_STATE);
  // Guardamos qué respuesta se cerró: si se vuelve a intentar y falla,
  // llega una respuesta nueva y el aviso aparece otra vez.
  const [dismissed, setDismissed] = useState<FormState | null>(null);
  const showError = Boolean(state.message) && dismissed !== state;

  function confirmDelete(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm(confirmMessage)) event.preventDefault();
  }

  return (
    <form action={formAction} onSubmit={confirmDelete} className={styles.form}>
      <Button type="submit" variant="danger" small disabled={pending}>
        {pending ? "Eliminando…" : "Eliminar"}
      </Button>
      {showError && (
        <div className={styles.error} role="alert">
          <span>{state.message}</span>
          <button
            type="button"
            className={styles.close}
            onClick={() => setDismissed(state)}
            aria-label="Cerrar aviso"
            title="Cerrar"
          >
            ✕
          </button>
        </div>
      )}
    </form>
  );
}
