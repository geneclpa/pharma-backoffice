import type { ReactNode } from "react";
import styles from "./Alert.module.css";

type Props = {
  tone?: "error" | "success" | "warning";
  children: ReactNode;
};

/** Mensaje destacado (errores generales, confirmaciones, avisos). */
export default function Alert({ tone = "error", children }: Props) {
  return (
    <p
      className={`${styles.alert} ${styles[tone]}`}
      role={tone === "error" ? "alert" : "status"}
    >
      {children}
    </p>
  );
}
