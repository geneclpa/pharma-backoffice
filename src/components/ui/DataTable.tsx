import Link from "next/link";
import type { ReactNode } from "react";
import { nextSort, type Sort } from "@/lib/sorting";
import styles from "./DataTable.module.css";

export type Column<T> = {
  header: string;
  cell: (row: T) => ReactNode;
  /** Alinea la columna a la derecha (p. ej. botones de acciones). */
  align?: "right";
  /** Si se indica, el título es un enlace que ordena por este campo. */
  sortField?: string;
};

/** Orden actual y cómo construir el enlace de otro orden. */
export type TableSort = {
  current: Sort;
  href: (sort: Sort) => string;
};

type Props<T> = {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  /** Texto cuando no hay filas. */
  empty?: string;
  /** Activa los títulos que ordenan (columnas con sortField). */
  sort?: TableSort;
};

const ARROWS = { asc: "▲", desc: "▼" } as const;

/** Título de columna: texto normal, o enlace para ordenar. */
function HeaderCell<T>({ column, sort }: { column: Column<T>; sort?: TableSort }) {
  const field = column.sortField;
  if (!field || !sort) return <>{column.header}</>;

  const active = sort.current.field === field;
  const next = nextSort(sort.current, field);
  return (
    <Link
      href={sort.href(next)}
      className={active ? `${styles.sortLink} ${styles.sortActive}` : styles.sortLink}
      title={`Ordenar por ${column.header.toLowerCase()} (${next.order === "asc" ? "A-Z" : "Z-A"})`}
    >
      {column.header}
      <span aria-hidden="true" className={styles.arrow}>
        {active ? ARROWS[sort.current.order] : "↕"}
      </span>
    </Link>
  );
}

/** Valor de aria-sort para lectores de pantalla. */
function ariaSort<T>(column: Column<T>, sort?: TableSort) {
  if (!column.sortField || !sort) return undefined;
  if (sort.current.field !== column.sortField) return "none" as const;
  return sort.current.order === "asc" ? ("ascending" as const) : ("descending" as const);
}

/** Tabla común para todos los listados. */
export default function DataTable<T>({ columns, rows, rowKey, empty = "No hay datos.", sort }: Props<T>) {
  if (rows.length === 0) {
    return <p className={styles.empty}>{empty}</p>;
  }

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.header}
                className={column.align === "right" ? styles.right : undefined}
                aria-sort={ariaSort(column, sort)}
              >
                <HeaderCell column={column} sort={sort} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((column) => (
                <td key={column.header} className={column.align === "right" ? styles.right : undefined}>
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
