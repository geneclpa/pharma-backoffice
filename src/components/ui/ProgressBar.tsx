import styles from "./ProgressBar.module.css";

type Props = {
  /** Porcentaje de 0 a 100. */
  value: number;
  /** Descripción para lectores de pantalla, p. ej. "SKU subidos". */
  label: string;
};

/** Barra de progreso común (usa la etiqueta nativa <progress>). */
export default function ProgressBar({ value, label }: Props) {
  const percent = Math.min(100, Math.max(0, value));
  return <progress className={styles.bar} value={percent} max={100} aria-label={label} />;
}
