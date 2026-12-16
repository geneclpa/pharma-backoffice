import styles from "./ComingSoon.module.css";

/** Aviso provisional para las secciones que aún no están construidas. */
export default function ComingSoon({ step }: { step: number }) {
  return (
    <div className={styles.box}>
      Esta sección se construirá en el paso {step}.
    </div>
  );
}
