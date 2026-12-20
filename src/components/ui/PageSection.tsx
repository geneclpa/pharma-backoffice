import type { ReactNode } from "react";
import styles from "./PageSection.module.css";

/** Bloque con título dentro de una página, p. ej. "Datos" y "Cambiar contraseña". */
export default function PageSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.title}>{title}</h2>
      {children}
    </section>
  );
}
