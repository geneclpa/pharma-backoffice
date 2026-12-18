import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./StatCard.module.css";

type Props = {
  label: string;
  value: ReactNode;
  /** Texto pequeño debajo de la cifra. */
  detail?: ReactNode;
  /** Si se indica, toda la tarjeta lleva a esa página. */
  href?: string;
};

/** Tarjeta con una cifra destacada (resúmenes y estadísticas). */
export default function StatCard({ label, value, detail, href }: Props) {
  const content = (
    <>
      <p className={styles.label}>{label}</p>
      <p className={styles.value}>{value}</p>
      {detail && <p className={styles.detail}>{detail}</p>}
    </>
  );

  return href ? (
    <Link href={href} className={`${styles.card} ${styles.link}`}>
      {content}
    </Link>
  ) : (
    <div className={styles.card}>{content}</div>
  );
}

/** Rejilla que coloca varias StatCard en fila (y en columna en móvil). */
export function StatGrid({ children }: { children: ReactNode }) {
  return <div className={styles.grid}>{children}</div>;
}
