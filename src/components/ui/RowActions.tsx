import type { FormState } from "@/lib/form-state";
import { LinkButton } from "./Button";
import DeleteButton from "./DeleteButton";
import styles from "./RowActions.module.css";

type Props = {
  editHref: string;
  deleteAction: (prev: FormState) => Promise<FormState>;
  confirmMessage: string;
};

/** Botones "Editar" y "Eliminar" de cada fila de un listado. */
export default function RowActions({ editHref, deleteAction, confirmMessage }: Props) {
  return (
    <div className={styles.actions}>
      <LinkButton href={editHref} variant="secondary" small>
        Editar
      </LinkButton>
      <DeleteButton action={deleteAction} confirmMessage={confirmMessage} />
    </div>
  );
}
