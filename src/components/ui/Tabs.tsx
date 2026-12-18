import Link from "next/link";
import styles from "./Tabs.module.css";

export type Tab = {
  label: string;
  href: string;
  /** Cifra opcional junto al nombre, p. ej. el total de elementos. */
  count?: string;
  active: boolean;
};

/** Pestañas hechas con enlaces (cada una es una dirección distinta). */
export default function Tabs({ tabs, label }: { tabs: Tab[]; label: string }) {
  return (
    <nav aria-label={label}>
      <ul className={styles.tabs}>
        {tabs.map((tab) => (
          <li key={tab.href}>
            <Link
              href={tab.href}
              className={tab.active ? `${styles.tab} ${styles.active}` : styles.tab}
              aria-current={tab.active ? "page" : undefined}
            >
              {tab.label}
              {tab.count !== undefined && <span className={styles.count}>{tab.count}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
