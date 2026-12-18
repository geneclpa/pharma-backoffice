import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import StatCard, { StatGrid } from "@/components/ui/StatCard";
import { api } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { formatNumber } from "@/lib/format";
import { navItemsFor } from "@/lib/navigation";
import { RESOURCES } from "@/lib/resources";
import type { CatalogStats } from "@/lib/types";
import styles from "./home.module.css";

export const metadata = { title: "Inicio" };

export default async function HomePage() {
  const [user, { data: stats }] = await Promise.all([
    getCurrentUser(),
    api.get<CatalogStats>("/api/v1/stats"),
  ]);
  // Accesos directos a las secciones de su rol (sin contar "Inicio").
  const sections = navItemsFor(user.role).filter((item) => item.href !== "/");
  // Cada cifra enlaza a su sección solo si el rol puede entrar en ella.
  const allowed = new Set(sections.map((item) => item.href));
  const hrefIfAllowed = (href: string) => (allowed.has(href) ? href : undefined);

  return (
    <>
      <PageHeader title={`Hola, ${user.name}`} description="Resumen del catálogo." />

      <StatGrid>
        <StatCard
          label="Productos"
          value={formatNumber(stats.products)}
          href={hrefIfAllowed(RESOURCES.products.path)}
        />
        <StatCard label="Marcas" value={formatNumber(stats.brands)} href={hrefIfAllowed(RESOURCES.brands.path)} />
        <StatCard
          label="Fabricantes"
          value={formatNumber(stats.manufacturers)}
          href={hrefIfAllowed(RESOURCES.manufacturers.path)}
        />
        {stats.users && (
          <StatCard
            label="Usuarios"
            value={formatNumber(stats.users.total)}
            detail={`${formatNumber(stats.users.active)} activos`}
            href={hrefIfAllowed(RESOURCES.users.path)}
          />
        )}
      </StatGrid>

      <h2 className={styles.heading}>Secciones</h2>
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
