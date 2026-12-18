"use client";

import { useRouter } from "next/navigation";
import { PAGE_SIZE_COOKIE, PAGE_SIZES } from "@/lib/limits";
import { listHref } from "@/lib/params";
import styles from "./Pagination.module.css";

type Props = {
  value: number;
  basePath: string;
  /** Parámetros que se mantienen (búsqueda, filtros, orden). */
  query: Record<string, string | undefined>;
};

/** Un año, en segundos: lo que dura la preferencia guardada. */
const ONE_YEAR = 60 * 60 * 24 * 365;

/**
 * Desplegable "Mostrar 20 / 50 / 100 por página".
 * Al cambiarlo vuelve a la página 1 y recuerda la elección (cookie) para
 * todos los listados, también al salir y volver al panel.
 */
export default function PageSizeSelect({ value, basePath, query }: Props) {
  const router = useRouter();

  return (
    <label className={styles.size}>
      Mostrar
      <select
        className={styles.sizeSelect}
        value={value}
        onChange={(event) => {
          const size = Number(event.target.value);
          document.cookie = `${PAGE_SIZE_COOKIE}=${size}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
          router.push(listHref(basePath, { ...query, per_page: size }));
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
