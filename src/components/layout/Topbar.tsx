import { logout } from "@/app/actions/auth";
import type { CurrentUser } from "@/lib/auth";
import Button from "@/components/ui/Button";
import styles from "./Topbar.module.css";

const ROLE_LABELS = { admin: "Administrador", user: "Editor" } as const;

/** Barra superior: quién está conectado y botón de salir. */
export default function Topbar({ user }: { user: CurrentUser }) {
  return (
    <header className={styles.topbar}>
      <div className={styles.user}>
        <span className={styles.name}>{user.name}</span>
        <span className={styles.role}>{ROLE_LABELS[user.role]}</span>
      </div>
      <form action={logout}>
        <Button type="submit" variant="secondary">
          Cerrar sesión
        </Button>
      </form>
    </header>
  );
}
