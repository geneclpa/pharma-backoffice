import Link from "next/link";
import { Fragment, type InputHTMLAttributes } from "react";
import { SEARCH_MAX } from "@/lib/limits";
import Button from "./Button";
import type { SelectOption } from "./SelectField";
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
  /** Desplegables opcionales para filtrar junto a la búsqueda (p. ej. por marca). */
  filters?: {
    name: string;
    label: string;
    options: SelectOption[];
    /** Texto de la opción "sin filtro", p. ej. "Todas las marcas". */
    allLabel: string;
    defaultValue?: string;
  }[];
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
        <Fragment key={filter.name}>
          <label htmlFor={`search-${filter.name}`} className={styles.label}>
            {filter.label}
          </label>
          <select
            id={`search-${filter.name}`}
            name={filter.name}
            defaultValue={filter.defaultValue ?? ""}
            className={styles.input}
          >
            <option value="">{filter.allLabel}</option>
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Fragment>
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
