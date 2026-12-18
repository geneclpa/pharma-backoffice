import type { ReactNode } from "react";
import styles from "./FormSection.module.css";

/** Grupo de campos con título dentro de un formulario (p. ej. "SEO"). */
export default function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className={styles.section}>
      <legend className={styles.title}>{title}</legend>
      {children}
    </fieldset>
  );
}
