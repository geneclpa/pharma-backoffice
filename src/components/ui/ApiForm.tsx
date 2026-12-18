"use client";
/**
 * Formulario común para crear y editar.
 *
 * Se encarga de lo que todos los formularios tienen en común:
 * enviar a la acción de servidor, mostrar "Guardando…", enseñar los
 * errores de la API y los botones Guardar / Cancelar.
 * Cada sección solo define sus campos.
 */

import { startTransition, useActionState, useState, type FormEvent, type ReactNode } from "react";
import { AFTER_SAVE_FIELD, type AfterSave } from "@/lib/after-save";
import { EMPTY_FORM_STATE, type FormAction } from "@/lib/form-state";
import Alert from "./Alert";
import Button, { LinkButton } from "./Button";
import styles from "./ApiForm.module.css";

type Props = {
  action: FormAction;
  /** A dónde vuelve "Cancelar". */
  cancelHref: string;
  submitLabel?: string;
  /**
   * Muestra dos botones: "Guardar y seguir editando" y "Guardar y volver".
   * La acción de servidor lee la elección del campo AFTER_SAVE_FIELD.
   */
  allowStay?: boolean;
  /** Recibe los errores por campo para pintarlos junto a cada uno. */
  children: (errors: Record<string, string>) => ReactNode;
};

export default function ApiForm({
  action,
  cancelHref,
  submitLabel = "Guardar",
  allowStay = false,
  children,
}: Props) {
  const [state, formAction, pending] = useActionState(action, EMPTY_FORM_STATE);
  // Qué botón se pulsó, para poner "Guardando…" solo en ese.
  const [clicked, setClicked] = useState<AfterSave>("back");

  // Enviamos "a mano" para que React no vacíe el formulario si hay errores.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // El botón pulsado viaja en el formulario (name/value del botón).
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const formData = new FormData(event.currentTarget, submitter);
    setClicked(formData.get(AFTER_SAVE_FIELD) === "stay" ? "stay" : "back");
    startTransition(() => formAction(formData));
  }

  const label = (button: AfterSave, text: string) =>
    pending && clicked === button ? "Guardando…" : text;

  return (
    <form onSubmit={handleSubmit} className={styles.form} noValidate>
      {state.message && <Alert>{state.message}</Alert>}

      {children(state.errors ?? {})}

      <div className={styles.footer}>
        <LinkButton href={cancelHref} variant="secondary">
          Cancelar
        </LinkButton>
        {allowStay ? (
          <>
            <Button type="submit" name={AFTER_SAVE_FIELD} value="stay" variant="secondary" disabled={pending}>
              {label("stay", `${submitLabel} y seguir editando`)}
            </Button>
            <Button type="submit" name={AFTER_SAVE_FIELD} value="back" disabled={pending}>
              {label("back", `${submitLabel} y volver al listado`)}
            </Button>
          </>
        ) : (
          <Button type="submit" disabled={pending}>
            {pending ? "Guardando…" : submitLabel}
          </Button>
        )}
      </div>
    </form>
  );
}
