"use client";

import type { TextareaHTMLAttributes } from "react";
import { useCharCount } from "@/lib/use-char-count";
import CharCounter from "./CharCounter";
import FieldShell, { useFieldIds } from "./FieldShell";
import styles from "./Field.module.css";

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
  hint?: string;
  /** Muestra "Quedan X de maxLength caracteres" debajo (requiere maxLength). */
  counter?: boolean;
};

/** Texto de varias líneas sin formato (p. ej. la meta descripción). */
export default function TextAreaField({
  label,
  error,
  hint,
  id,
  counter = false,
  defaultValue,
  onChange,
  ...textareaProps
}: Props) {
  const { controlId, errorId, a11yProps } = useFieldIds(id, error);
  const { count, handleChange } = useCharCount<HTMLTextAreaElement>(defaultValue, onChange);

  return (
    <FieldShell label={label} controlId={controlId} errorId={errorId} error={error} hint={hint}>
      <textarea
        id={controlId}
        className={styles.control}
        defaultValue={defaultValue}
        onChange={handleChange}
        {...a11yProps}
        {...textareaProps}
      />
      {counter && textareaProps.maxLength !== undefined && (
        <CharCounter count={count} max={textareaProps.maxLength} />
      )}
    </FieldShell>
  );
}
