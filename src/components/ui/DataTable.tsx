import type { ReactNode } from "react";
import styles from "./DataTable.module.css";

export type Column<T> = {
  header: string;
  cell: (row: T) => ReactNode;
  /** Alinea la columna a la derecha (p. ej. botones de acciones). */
  align?: "right";
};

type Props<T> = {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  /** Texto cuando no hay filas. */
  empty?: string;
};

/** Tabla común para todos los listados. */
export default function DataTable<T>({ columns, rows, rowKey, empty = "No hay datos." }: Props<T>) {
  if (rows.length === 0) {
    return <p className={styles.empty}>{empty}</p>;
  }

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.header} className={column.align === "right" ? styles.right : undefined}>
                {column.header}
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
