"use client";

import { useState, type InputHTMLAttributes } from "react";
import { useCharCount } from "@/lib/use-char-count";
import CharCounter from "./CharCounter";
import FieldShell, { useFieldIds } from "./FieldShell";
import styles from "./Field.module.css";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  /** Mensaje de error de este campo (p. ej. el que devuelve la API). */
  error?: string;
  hint?: string;
  /** Mensaje en verde cuando el valor es correcto. */
  success?: string;
  /** Muestra "Quedan X de maxLength caracteres" debajo (requiere maxLength). */
  counter?: boolean;
};

/**
 * Campo de texto común: etiqueta + input + error (+ contador opcional).
 * Si es de contraseña (type="password") lleva un botón con un ojo para
 * ver u ocultar lo que se escribe.
 */
export default function Field({
  label,
  error,
  hint,
  success,
  id,
  counter = false,
  defaultValue,
  onChange,
  ...inputProps
}: Props) {
  const { controlId, errorId, a11yProps } = useFieldIds(id, error);
  const { count, handleChange } = useCharCount<HTMLInputElement>(defaultValue, onChange);
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = inputProps.type === "password";

  const input = (
    <input
      id={controlId}
      className={styles.control}
      defaultValue={defaultValue}
      onChange={handleChange}
      {...a11yProps}
      {...inputProps}
      type={isPassword && showPassword ? "text" : inputProps.type}
    />
  );

  return (
    <FieldShell label={label} controlId={controlId} errorId={errorId} error={error} hint={hint} success={success}>
      {isPassword ? (
        <div className={styles.passwordWrap}>
          {input}
          <button
            type="button"
            className={styles.passwordToggle}
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-pressed={showPassword}
            aria-controls={controlId}
            title={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            <EyeIcon crossed={showPassword} />
          </button>
        </div>
      ) : (
        input
      )}
      {counter && inputProps.maxLength !== undefined && (
        <CharCounter count={count} max={inputProps.maxLength} />
      )}
    </FieldShell>
  );
}

/** Icono de ojo (tachado cuando la contraseña está visible). */
function EyeIcon({ crossed }: { crossed: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {crossed && <path d="M3 3l18 18" />}
    </svg>
  );
}
