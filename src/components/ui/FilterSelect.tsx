"use client";

import { useRouter } from "next/navigation";
import { startTransition, useOptimistic, type ChangeEvent } from "react";
import { listHref } from "@/lib/params";
import type { SelectOption } from "./SelectField";
import styles from "./SearchForm.module.css";

export type Filter = {
  name: string;
  label: string;
  options: SelectOption[];
  /** Texto de la opción "sin filtro", p. ej. "Todas las marcas". */
  allLabel: string;
  /** Valor aplicado ahora mismo (el de la URL). */
  defaultValue?: string;
};

/**
 * Desplegable de filtro de SearchForm. Se aplica nada más elegir, junto con
 * lo que haya escrito en el buscador y los demás filtros.
 */
export default function FilterSelect({
  name,
  label,
  options,
  allLabel,
  defaultValue = "",
  basePath,
}: Filter & { basePath: string }) {
  const router = useRouter();
  // Muestra lo elegido mientras carga; después manda el valor de la URL
  // (así también se actualiza con "Quitar" o con el botón Atrás).
  const [value, setValue] = useOptimistic(defaultValue);

  function apply(event: ChangeEvent<HTMLSelectElement>) {
    const { form, value: chosen } = event.currentTarget;
    if (!form) return;
    const params: Record<string, string> = {};
    new FormData(form).forEach((v, key) => (params[key] = String(v).trim()));
    startTransition(() => {
      setValue(chosen);
      router.push(listHref(basePath, params));
    });
  }

  return (
    <>
      <label htmlFor={`search-${name}`} className={styles.label}>
        {label}
      </label>
      <select id={`search-${name}`} name={name} value={value} onChange={apply} className={styles.input}>
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </>
  );
}
