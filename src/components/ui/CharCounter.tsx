import { formatNumber } from "@/lib/format";
import styles from "./CharCounter.module.css";

type Props = {
  /** Caracteres escritos. */
  count: number;
  /** Máximo permitido. */
  max: number;
};

const format = (n: number) => formatNumber(n);

/** "Quedan 591 de 800 caracteres"; en rojo si se supera el máximo. */
export default function CharCounter({ count, max }: Props) {
  const remaining = max - count;
  const over = remaining < 0;

  return (
    <p className={over ? `${styles.counter} ${styles.over}` : styles.counter} aria-live="polite">
      {over
        ? `Te pasas por ${format(-remaining)} caracteres (máximo ${format(max)})`
        : `Quedan ${format(remaining)} de ${format(max)} caracteres`}
    </p>
  );
}
