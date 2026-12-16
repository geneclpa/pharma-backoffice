import type { ReactNode } from "react";
import styles from "./Alert.module.css";

type Props = {
  tone?: "error" | "success";
  children: ReactNode;
};

/** Mensaje destacado (errores generales, confirmaciones). */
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
