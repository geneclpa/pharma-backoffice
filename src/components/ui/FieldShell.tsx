import { useId, type ReactNode } from "react";
import styles from "./Field.module.css";

/**
 * Ids para enlazar etiqueta, control y mensaje de error
 * (así los lectores de pantalla leen el error del campo correcto).
 */
export function useFieldIds(id?: string, error?: string) {
  const autoId = useId();
  const controlId = id ?? autoId;
  const errorId = `${controlId}-error`;
  return {
    controlId,
    errorId,
    a11yProps: {
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? errorId : undefined,
    },
  };
}

type Props = {
  label: string;
  controlId: string;
  errorId: string;
  error?: string;
  hint?: string;
  /** Mensaje en verde cuando el valor es correcto (sustituye a la ayuda). */
  success?: string;
  children: ReactNode;
};

/** Envoltorio común de cualquier campo: etiqueta + control + ayuda + error. */
export default function FieldShell({ label, controlId, errorId, error, hint, success, children }: Props) {
  return (
    <div className={styles.field}>
      <label htmlFor={controlId} className={styles.label}>
        {label}
      </label>
      {children}
      {success && !error && <p className={styles.success}>{success}</p>}
      {hint && !error && !success && <p className={styles.hint}>{hint}</p>}
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
