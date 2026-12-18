import Link from "next/link";
import type { ApiMeta } from "@/lib/api";
import { DEFAULT_PAGE_SIZE, PAGE_SIZES } from "@/lib/limits";
import { listHref, perPageParam } from "@/lib/params";
import PageSizeSelect from "./PageSizeSelect";
import styles from "./Pagination.module.css";

type Props = {
  meta: ApiMeta;
  /** Página del panel, p. ej. "/marcas". */
  basePath: string;
  /** Otros parámetros que deben mantenerse al cambiar de página (p. ej. el orden). */
  query?: Record<string, string | undefined>;
  /** Tamaño de página que no hace falta escribir en los enlaces (ver readPageSize). */
  defaultSize?: number;
  /** "top": solo el contador y el tamaño (encima de la tabla). */
  position?: "top" | "bottom";
};

/** Cuántas páginas se muestran a cada lado de la actual. */
const WINDOW = 2;

/**
 * Paginación común: "Anterior 1 2 [3] 4 5 Siguiente", con el número de
 * resultados y el tamaño de página. Arriba de la tabla (position="top")
 * solo muestra el número de resultados y el tamaño.
 */
export default function Pagination({ meta, basePath, query = {}, defaultSize = DEFAULT_PAGE_SIZE, position = "bottom" }: Props) {
  const { page, total_pages: totalPages, total, per_page: perPage } = meta;
  // El tamaño elegido se mantiene al cambiar de página.
  const pageQuery = { ...query, per_page: perPageParam(perPage, defaultSize) };
  const href = (n: number) => listHref(basePath, { ...pageQuery, page: n });

  const first = Math.max(1, page - WINDOW);
  const last = Math.min(totalPages, page + WINDOW);
  const pages = Array.from({ length: last - first + 1 }, (_, i) => first + i);

  // Primer y último elemento de la página: "1–20 de 603".
  const from = (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, total);

  // Arriba no se muestra nada si no hay resultados (la tabla ya lo dice).
  if (position === "top" && total === 0) return null;

  const info = (
    <div className={styles.info}>
      <span className={styles.summary}>
        <strong className={styles.total}>{total}</strong> {total === 1 ? "resultado" : "resultados"}
        {totalPages > 1 && ` · mostrando ${from}–${to}`}
      </span>
      {/* Solo tiene sentido si hay más resultados que el tamaño más pequeño. */}
      {total > PAGE_SIZES[0] && <PageSizeSelect value={perPage} basePath={basePath} query={query} />}
    </div>
  );

  if (position === "top") {
    return <div className={`${styles.pagination} ${styles.top}`}>{info}</div>;
  }

  return (
    <nav className={styles.pagination} aria-label="Paginación">
      {info}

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
