import type { ReactNode } from "react";
import styles from "./Badge.module.css";

export type BadgeTone = "success" | "warning" | "danger" | "muted";

/** Etiqueta pequeña de estado, p. ej. "Subido". */
export default function Badge({ tone = "muted", children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={`${styles.badge} ${styles[tone]}`}>{children}</span>;
}
