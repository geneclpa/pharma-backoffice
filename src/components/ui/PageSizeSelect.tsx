"use client";

import { useRouter } from "next/navigation";
import { PAGE_SIZES } from "@/lib/limits";
import { listHref } from "@/lib/params";
import styles from "./Pagination.module.css";

type Props = {
  value: number;
  basePath: string;
  /** Parámetros que se mantienen (búsqueda, filtros, orden). */
  query: Record<string, string | undefined>;
  /** Tamaño por defecto de este listado (no se escribe en la URL). */
  defaultSize: number;
};

/** Desplegable "Mostrar 20 / 50 / 100 por página". Al cambiarlo vuelve a la página 1. */
export default function PageSizeSelect({ value, basePath, query, defaultSize }: Props) {
  const router = useRouter();

  return (
    <label className={styles.size}>
      Mostrar
      <select
        className={styles.sizeSelect}
        value={value}
        onChange={(event) => {
          const size = Number(event.target.value);
          router.push(listHref(basePath, { ...query, per_page: size === defaultSize ? undefined : size }));
        }}
      >
        {PAGE_SIZES.map((size) => (
          <option key={size} value={size}>
            {size}
          </option>
        ))}
      </select>
      por página
    </label>
  );
}
