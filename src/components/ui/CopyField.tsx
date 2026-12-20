"use client";

import { useRef, useState } from "react";
import Button from "./Button";
import fieldStyles from "./Field.module.css";
import FieldShell, { useFieldIds } from "./FieldShell";
import styles from "./CopyField.module.css";

type Props = { label: string; value: string };

/** Texto de solo lectura con un botón "Copiar". */
export default function CopyField({ label, value }: Props) {
  const { controlId, errorId } = useFieldIds();
  const inputRef = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<"copied" | "manual" | null>(null);

  async function copy() {
    inputRef.current?.select();
    try {
      await navigator.clipboard.writeText(value);
      setResult("copied");
    } catch {
      // Sin permiso para el portapapeles: el texto queda seleccionado.
      setResult("manual");
    }
  }

  return (
    <FieldShell
      label={label}
      controlId={controlId}
      errorId={errorId}
      success={result === "copied" ? "Copiada." : undefined}
      hint={result === "manual" ? "Pulsa Ctrl + C para copiarla." : undefined}
    >
      <div className={styles.row}>
        <input
          ref={inputRef}
          id={controlId}
          className={`${fieldStyles.control} ${styles.value}`}
          value={value}
          readOnly
          onFocus={(event) => event.target.select()}
        />
        <Button onClick={copy}>Copiar</Button>
      </div>
    </FieldShell>
  );
}
