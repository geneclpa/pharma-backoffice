import Link from "next/link";
import type { InputHTMLAttributes } from "react";
import Button from "./Button";
import styles from "./SearchForm.module.css";

type Props = {
  /** Página que recibe la búsqueda, p. ej. "/productos". */
  action: string;
  /** Nombre del parámetro en la URL, p. ej. "sku" → /productos?sku=… */
  name: string;
  label: string;
  placeholder?: string;
  /** Valor inicial (p. ej. lo que ya se buscó). */
  defaultValue?: string;
  /** Teclado en móviles: "numeric" para números. */
  inputMode?: InputHTMLAttributes<HTMLInputElement>["inputMode"];
  /** Otros parámetros que se mantienen al buscar (p. ej. la pestaña); los vacíos se omiten. */
  hidden?: Record<string, string | undefined>;
  /** Por defecto es obligatorio escribir algo. */
  required?: boolean;
  buttonLabel?: string;
  /** Si se indica, muestra un enlace para quitar la búsqueda. */
  clearHref?: string;
};

/** Buscador sencillo: envía lo escrito a la página indicada (?name=valor). */
export default function SearchForm({
  action,
  name,
  label,
  placeholder,
  defaultValue,
  inputMode,
  hidden = {},
  required = true,
  buttonLabel = "Buscar",
  clearHref,
}: Props) {
  return (
    <form action={action} method="get" className={styles.form} role="search">
      {Object.entries(hidden).map(
        ([key, value]) => value && <input key={key} type="hidden" name={key} value={value} />,
      )}
      <label htmlFor={`search-${name}`} className={styles.label}>
        {label}
      </label>
      <input
        id={`search-${name}`}
        name={name}
        type="search"
        placeholder={placeholder}
        defaultValue={defaultValue}
        inputMode={inputMode}
        className={styles.input}
        required={required}
      />
      <Button type="submit" variant="secondary">
        {buttonLabel}
      </Button>
      {clearHref && (
        <Link href={clearHref} className={styles.clear}>
          Quitar
        </Link>
      )}
    </form>
  );
}
