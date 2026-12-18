import type { Column } from "./DataTable";
import { formatDate, formatDateTime } from "@/lib/format";
import styles from "./RecordInfo.module.css";

/** Datos de creación que traen los elementos de la API. */
type Created = {
  created_at: string;
  /** Algunos elementos no guardan quién los creó (p. ej. los usuarios). */
  created_by_name?: string | null;
};

type Props = Created & {
  updated_at?: string;
};

/**
 * Línea con la fecha de creación, quién lo creó y la última modificación.
 * Va bajo el título de las fichas:
 *   "Creado el 22/08/2026, 16:43 por Administrador · Última modificación el 17/12/2026, 01:07"
 */
export default function RecordInfo({ created_at, created_by_name, updated_at }: Props) {
  return (
    <p className={styles.info}>
      Creado el {formatDateTime(created_at)}
      {created_by_name && <> por {created_by_name}</>}
      {updated_at && updated_at !== created_at && <> · Última modificación el {formatDateTime(updated_at)}</>}
    </p>
  );
}

/**
 * Columna "Creado" común de los listados: la fecha y, debajo, quién lo creó.
 * Al pasar el ratón por la fecha se ve también la hora.
 */
export function createdColumn<T extends Created>(): Column<T> {
  return {
    header: "Creado",
    cell: (row) => (
      <span className={styles.cell}>
        <span title={formatDateTime(row.created_at)}>{formatDate(row.created_at)}</span>
        {row.created_by_name && <span className={styles.by}>por {row.created_by_name}</span>}
      </span>
    ),
  };
}
