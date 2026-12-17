import type { SelectHTMLAttributes } from "react";
import FieldShell, { useFieldIds } from "./FieldShell";
import styles from "./Field.module.css";

export type SelectOption = { value: string | number; label: string };

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  options: SelectOption[];
  /** Texto de la opción vacía, p. ej. "Elige un fabricante". */
  placeholder?: string;
  error?: string;
  hint?: string;
};

/** Desplegable común: el usuario ve el nombre, el formulario envía el id. */
export default function SelectField({
  label,
  options,
  placeholder,
  error,
  hint,
  id,
  ...selectProps
}: Props) {
  const { controlId, errorId, a11yProps } = useFieldIds(id, error);

  return (
    <FieldShell label={label} controlId={controlId} errorId={errorId} error={error} hint={hint}>
      <select id={controlId} className={styles.control} {...a11yProps} {...selectProps}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}
