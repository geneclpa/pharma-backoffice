/**
 * Estructura común de todas las páginas del panel:
 * menú lateral + barra superior + contenido de la página.
 *
 * La carpeta "(panel)" va entre paréntesis: agrupa estas páginas para
 * que compartan este layout, pero NO aparece en la URL.
 */

import SessionKeeper from "@/components/layout/SessionKeeper";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import { getCurrentUser } from "@/lib/auth";
import styles from "./panel.module.css";

export default async function PanelLayout({ children }: LayoutProps<"/">) {
  const user = await getCurrentUser();

  return (
    <div className={styles.shell}>
      <Sidebar role={user.role} />
      <div className={styles.main}>
        <Topbar user={user} />
        <main className={styles.content}>
          <SessionKeeper />
          {children}
        </main>
      </div>
    </div>
  );
}
