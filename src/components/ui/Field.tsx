"use client";

import type { InputHTMLAttributes } from "react";
import { useCharCount } from "@/lib/use-char-count";
import CharCounter from "./CharCounter";
import FieldShell, { useFieldIds } from "./FieldShell";
import styles from "./Field.module.css";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  /** Mensaje de error de este campo (p. ej. el que devuelve la API). */
  error?: string;
  hint?: string;
  /** Muestra "Quedan X de maxLength caracteres" debajo (requiere maxLength). */
  counter?: boolean;
};

/** Campo de texto común: etiqueta + input + error (+ contador opcional). */
export default function Field({
  label,
  error,
  hint,
  id,
  counter = false,
  defaultValue,
  onChange,
  ...inputProps
}: Props) {
  const { controlId, errorId, a11yProps } = useFieldIds(id, error);
  const { count, handleChange } = useCharCount<HTMLInputElement>(defaultValue, onChange);

  return (
    <FieldShell label={label} controlId={controlId} errorId={errorId} error={error} hint={hint}>
      <input
        id={controlId}
        className={styles.control}
        defaultValue={defaultValue}
        onChange={handleChange}
        {...a11yProps}
        {...inputProps}
      />
      {counter && inputProps.maxLength !== undefined && (
        <CharCounter count={count} max={inputProps.maxLength} />
      )}
    </FieldShell>
  );
}
