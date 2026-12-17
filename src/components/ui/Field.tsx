import type { InputHTMLAttributes } from "react";
import FieldShell, { useFieldIds } from "./FieldShell";
import styles from "./Field.module.css";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  /** Mensaje de error de este campo (p. ej. el que devuelve la API). */
  error?: string;
  hint?: string;
};

/** Campo de texto común: etiqueta + input + error. */
export default function Field({ label, error, hint, id, ...inputProps }: Props) {
  const { controlId, errorId, a11yProps } = useFieldIds(id, error);

  return (
    <FieldShell label={label} controlId={controlId} errorId={errorId} error={error} hint={hint}>
      <input id={controlId} className={styles.control} {...a11yProps} {...inputProps} />
    </FieldShell>
  );
}
