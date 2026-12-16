import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { getCurrentUser } from "@/lib/auth";
import { navItemsFor } from "@/lib/navigation";
import styles from "./home.module.css";

export const metadata = { title: "Inicio" };

export default async function HomePage() {
  const user = await getCurrentUser();
  // Accesos directos a las secciones de su rol (sin contar "Inicio").
  const sections = navItemsFor(user.role).filter((item) => item.href !== "/");

  return (
    <>
      <PageHeader
        title={`Hola, ${user.name}`}
        description="Elige una sección para empezar. Las estadísticas llegarán en el paso 6."
      />
      <ul className={styles.grid}>
        {sections.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className={styles.card}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
