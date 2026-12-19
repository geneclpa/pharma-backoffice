import { isActive, isInactive, type Ending, type WithStatus } from "@/lib/status";
import Alert from "./Alert";
import Badge from "./Badge";
import type { Column } from "./DataTable";
import styles from "./Status.module.css";

/**
 * Columna "Estado" común de los listados. Si el elemento está inactivo por
 * culpa de su marca o su fabricante, lo dice.
 */
export function statusColumn<T extends WithStatus>(ending: Ending): Column<T> {
  // "os" → Activo, "as" → Activa
  const letter = ending[0];
  return {
    header: "Estado",
    cell: (row) => {
      if (isActive(row.effective_active)) return <Badge tone="success">Activ{letter}</Badge>;
      if (!isActive(row.active)) return <Badge tone="muted">Inactiv{letter}</Badge>;
      const cause = isInactive(row.brand_active) ? "la marca" : "el fabricante";
      return (
        <Badge tone="warning">
          Inactiv{letter} por {cause}
        </Badge>
      );
    },
  };
}

type NoticeProps = {
  record: WithStatus & { brand_name?: string; manufacturer_name: string };
  /** De qué se habla, p. ej. "este producto". */
  subject: string;
};

/** Aviso en la ficha cuando su marca o su fabricante están inactivos. */
export function InheritedStatusNotice({ record, subject }: NoticeProps) {
  const causes: string[] = [];
  if (isInactive(record.brand_active)) causes.push(`la marca ${record.brand_name} esté inactiva`);
  if (isInactive(record.manufacturer_active)) causes.push(`el fabricante ${record.manufacturer_name} esté inactivo`);
  if (causes.length === 0) return null;

  return (
    <div className={styles.notice}>
      <Alert tone="warning">
        Mientras {causes.join(" o ")}, {subject} también lo estará, sea cual sea su propio estado.
      </Alert>
    </div>
  );
}
