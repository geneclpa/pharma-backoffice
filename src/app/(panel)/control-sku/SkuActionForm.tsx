"use client";
/**
 * Formulario de una acción sobre un SKU (descartar o recuperar):
 * nota opcional, confirmación y aviso si la API la rechaza.
 */

import { useActionState, type FormEvent } from "react";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import { EMPTY_FORM_STATE, type FormState } from "@/lib/form-state";
import styles from "./control-sku.module.css";

/** Máximo de la nota (columna notes de la API). */
const NOTES_MAX = 255;

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  label: string;
  pendingLabel: string;
  variant?: "primary" | "secondary" | "danger";
  /** Muestra el campo "Motivo" (para descartar). */
  withNotes?: boolean;
  confirmMessage: string;
};

export default function SkuActionForm({
  action,
  label,
  pendingLabel,
  variant = "secondary",
  withNotes = false,
  confirmMessage,
}: Props) {
  const [state, formAction, pending] = useActionState(action, EMPTY_FORM_STATE);

  function confirm(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm(confirmMessage)) event.preventDefault();
  }

  return (
    <form action={formAction} onSubmit={confirm} className={styles.actionForm}>
      {state.message && <Alert>{state.message}</Alert>}
      {withNotes && (
        <Field
          label="Motivo (opcional)"
          name="notes"
          placeholder="p. ej. Producto descatalogado por el fabricante"
          maxLength={NOTES_MAX}
          counter
          error={state.errors?.notes}
        />
      )}
      <div>
        <Button type="submit" variant={variant} disabled={pending}>
          {pending ? pendingLabel : label}
        </Button>
      </div>
    </form>
  );
}
