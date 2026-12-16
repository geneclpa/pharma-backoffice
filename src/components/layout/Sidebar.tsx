import type { Role } from "@/lib/session";
import { navItemsFor } from "@/lib/navigation";
import NavLink from "./NavLink";
import styles from "./Sidebar.module.css";

/** Menú lateral: solo muestra las secciones permitidas para el rol. */
export default function Sidebar({ role }: { role: Role }) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>Pharma Backoffice</div>
      <nav aria-label="Menú principal">
        <ul className={styles.list}>
          {navItemsFor(role).map((item) => (
            <li key={item.href}>
              <NavLink href={item.href} className={styles.link} activeClassName={styles.active}>
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
