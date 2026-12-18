import type { ReactNode } from "react";
import styles from "./StatCard.module.css";

type Props = {
  label: string;
  value: ReactNode;
  /** Texto pequeño debajo de la cifra. */
  detail?: ReactNode;
};

/** Tarjeta con una cifra destacada (resúmenes y estadísticas). */
export default function StatCard({ label, value, detail }: Props) {
  return (
    <div className={styles.card}>
      <p className={styles.label}>{label}</p>
      <p className={styles.value}>{value}</p>
      {detail && <p className={styles.detail}>{detail}</p>}
    </div>
  );
}

/** Rejilla que coloca varias StatCard en fila (y en columna en móvil). */
export function StatGrid({ children }: { children: ReactNode }) {
  return <div className={styles.grid}>{children}</div>;
}
