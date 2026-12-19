import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import StatCard, { StatGrid } from "@/components/ui/StatCard";
import { api } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { formatNumber } from "@/lib/format";
import { navItemsFor } from "@/lib/navigation";
import { RESOURCES } from "@/lib/resources";
import type { CatalogStats, StatusTotals } from "@/lib/types";
import styles from "./home.module.css";

export const metadata = { title: "Inicio" };

/** "640 activos · 6 inactivos" ("activas" con ending = "as") */
function statusDetail({ total, active }: StatusTotals, ending: "os" | "as" = "os") {
  return `${formatNumber(active)} activ${ending} · ${formatNumber(total - active)} inactiv${ending}`;
}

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

  const cards = [
    { label: "Productos", totals: stats.products, path: RESOURCES.products.path },
    { label: "Marcas", totals: stats.brands, path: RESOURCES.brands.path, ending: "as" as const },
    { label: "Fabricantes", totals: stats.manufacturers, path: RESOURCES.manufacturers.path },
    { label: "Usuarios", totals: stats.users, path: RESOURCES.users.path },
  ];

  return (
    <>
      <PageHeader title={`Hola, ${user.name}`} description="Resumen del catálogo." />

      <StatGrid>
        {cards.map(
          ({ label, totals, path, ending }) =>
            totals && (
              <StatCard
                key={path}
                label={label}
                value={formatNumber(totals.total)}
                detail={statusDetail(totals, ending)}
                href={hrefIfAllowed(path)}
              />
            ),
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
