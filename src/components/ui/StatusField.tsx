"use client";

import { useState } from "react";
import { isActive, type Ending } from "@/lib/status";
import Alert from "./Alert";
import SelectField from "./SelectField";

type Props = {
  /** Estado propio guardado (1 = activo). */
  active: number;
  ending: Ending;
  error?: string;
  /** Aviso al pasar de activo a inactivo, p. ej. a cuántos productos afecta. */
  warning: string;
  /** false = se ve el estado, pero no se puede cambiar (solo el admin). */
  canChange: boolean;
};

/** Selector Activo/Inactivo común de las fichas. */
export default function StatusField({ active, ending, error, warning, canChange }: Props) {
  const [value, setValue] = useState(isActive(active) ? "1" : "0");
  const letter = ending[0];

  return (
    <>
      <SelectField
        label="Estado"
        name="active"
        options={[
          { value: "1", label: `Activ${letter}` },
          { value: "0", label: `Inactiv${letter}` },
        ]}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        error={error}
        // Un campo desactivado no se envía: la API conserva el estado actual.
        disabled={!canChange}
        hint={canChange ? undefined : "Solo un administrador puede cambiarlo."}
      />
      {isActive(active) && value === "0" && <Alert tone="warning">{warning}</Alert>}
    </>
  );
}
