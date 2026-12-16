import type { Metadata } from "next";
import LoginForm from "./LoginForm";
import styles from "./login.module.css";

export const metadata: Metadata = {
  title: "Iniciar sesión",
};

export default function LoginPage() {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <h1 className={styles.title}>Pharma Backoffice</h1>
        <p className={styles.subtitle}>Inicia sesión para continuar</p>
        <LoginForm />
      </section>
    </main>
  );
}
