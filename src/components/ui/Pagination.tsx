import Link from "next/link";
import type { ApiMeta } from "@/lib/api";
import { listHref } from "@/lib/sorting";
import styles from "./Pagination.module.css";

type Props = {
  meta: ApiMeta;
  /** Página del panel, p. ej. "/marcas". */
  basePath: string;
  /** Otros parámetros que deben mantenerse al cambiar de página (p. ej. el orden). */
  query?: Record<string, string | undefined>;
};

/** Cuántas páginas se muestran a cada lado de la actual. */
const WINDOW = 2;

/** Paginación común: "Anterior 1 2 [3] 4 5 Siguiente". */
export default function Pagination({ meta, basePath, query = {} }: Props) {
  const { page, total_pages: totalPages, total } = meta;
  const href = (n: number) => listHref(basePath, { ...query, page: n });

  const first = Math.max(1, page - WINDOW);
  const last = Math.min(totalPages, page + WINDOW);
  const pages = Array.from({ length: last - first + 1 }, (_, i) => first + i);

  return (
    <nav className={styles.pagination} aria-label="Paginación">
      <span className={styles.summary}>
        {total} {total === 1 ? "resultado" : "resultados"}
      </span>

      {totalPages > 1 && (
        <ul className={styles.pages}>
          <li>
            {page > 1 ? (
              <Link href={href(page - 1)} className={styles.link}>
                Anterior
              </Link>
            ) : (
              <span className={`${styles.link} ${styles.disabled}`}>Anterior</span>
            )}
          </li>
          {pages.map((n) => (
            <li key={n}>
              <Link
                href={href(n)}
                className={n === page ? `${styles.link} ${styles.current}` : styles.link}
                aria-current={n === page ? "page" : undefined}
              >
                {n}
              </Link>
            </li>
          ))}
          <li>
            {page < totalPages ? (
              <Link href={href(page + 1)} className={styles.link}>
                Siguiente
              </Link>
            ) : (
              <span className={`${styles.link} ${styles.disabled}`}>Siguiente</span>
            )}
          </li>
        </ul>
      )}
    </nav>
  );
}
