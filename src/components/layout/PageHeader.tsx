import type { ReactNode } from "react";
import styles from "./PageHeader.module.css";

type Props = {
  title: string;
  description?: string;
  /** Información extra bajo la descripción, p. ej. <RecordInfo />. */
  meta?: ReactNode;
  /** Botones a la derecha, p. ej. "Nuevo fabricante". */
  actions?: ReactNode;
};

/** Cabecera común de todas las páginas del panel. */
export default function PageHeader({ title, description, meta, actions }: Props) {
  return (
    <div className={styles.header}>
      <div>
        <h1 className={styles.title}>{title}</h1>
        {description && <p className={styles.description}>{description}</p>}
        {meta}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  );
}
