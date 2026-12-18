import Alert from "./Alert";
import styles from "./FlashMessage.module.css";

const MESSAGES: Record<string, string> = {
  creado: "Creado correctamente.",
  guardado: "Cambios guardados.",
  eliminado: "Eliminado correctamente.",
  descartado: "SKU descartado.",
  recuperado: "SKU recuperado: vuelve a estar pendiente.",
};

/** Mensaje de éxito tras volver de crear, editar o borrar (?ok=…). */
export default function FlashMessage({ code }: { code?: string | string[] }) {
  const message = typeof code === "string" ? MESSAGES[code] : undefined;
  if (!message) return null;

  return (
    <div className={styles.flash}>
      <Alert tone="success">{message}</Alert>
    </div>
  );
}
