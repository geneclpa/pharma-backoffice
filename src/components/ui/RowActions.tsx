import type { FormState } from "@/lib/form-state";
import { LinkButton } from "./Button";
import DeleteButton from "./DeleteButton";
import styles from "./RowActions.module.css";

type Props = {
  editHref: string;
  /** Sin acción de borrar no se muestra "Eliminar" (p. ej. rol sin permiso). */
  deleteAction?: (prev: FormState) => Promise<FormState>;
  confirmMessage?: string;
};

/** Botones "Editar" y "Eliminar" de cada fila de un listado. */
export default function RowActions({ editHref, deleteAction, confirmMessage = "¿Eliminar?" }: Props) {
  return (
    <div className={styles.actions}>
      <LinkButton href={editHref} variant="secondary" small>
        Editar
      </LinkButton>
      {deleteAction && <DeleteButton action={deleteAction} confirmMessage={confirmMessage} />}
    </div>
  );
}
