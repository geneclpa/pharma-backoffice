import Link from "next/link";
import type { InputHTMLAttributes } from "react";
import { SEARCH_MAX } from "@/lib/limits";
import Button from "./Button";
import FilterSelect, { type Filter } from "./FilterSelect";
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
  /** Desplegables opcionales (p. ej. por marca): se aplican al elegir, sin pulsar el botón. */
  filters?: Filter[];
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
  filters = [],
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
        // Al cambiar la búsqueda de la URL (p. ej. con "Quitar") se actualiza el texto.
        key={defaultValue}
        id={`search-${name}`}
        name={name}
        type="search"
        placeholder={placeholder}
        defaultValue={defaultValue}
        inputMode={inputMode}
        className={styles.input}
        maxLength={SEARCH_MAX}
        required={required}
      />
      {filters.map((filter) => (
        <FilterSelect key={filter.name} basePath={action} {...filter} />
      ))}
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
