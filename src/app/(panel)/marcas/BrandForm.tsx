"use client";

import { useState, useTransition, type MouseEvent } from "react";
import ApiForm from "@/components/ui/ApiForm";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import HtmlEditor from "@/components/ui/HtmlEditor";
import SelectField, { type SelectOption } from "@/components/ui/SelectField";
import StatusField from "@/components/ui/StatusField";
import type { FormAction } from "@/lib/form-state";
import { countOf } from "@/lib/format";
import { MAX_LENGTHS } from "@/lib/limits";
import { RESOURCES } from "@/lib/resources";
import type { Brand } from "@/lib/types";
import { getManufacturerTexts, type ManufacturerTexts } from "./actions";
import styles from "./BrandForm.module.css";

type Props = {
  action: FormAction;
  /** Fabricantes para el desplegable (se ve el nombre, se envía el id). */
  manufacturers: SelectOption[];
  /** Sin marca = alta; con marca = edición. */
  brand?: Brand;
  /** ¿Puede cambiar el estado? (solo el admin) Por defecto, no. */
  canChangeStatus?: boolean;
};

/** Campos que se rellenan con los del fabricante. */
const COPIED_FIELDS = ["name", "short_description", "long_description"] as const;

export default function BrandForm({ action, manufacturers, brand, canChangeStatus = false }: Props) {
  // Lo copiado del fabricante. "version" vuelve a montar los campos para que muestren el valor nuevo.
  const [copied, setCopied] = useState<{ texts: ManufacturerTexts; version: number } | null>(null);
  const [copyMessage, setCopyMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [copying, startCopy] = useTransition();

  const value = (field: (typeof COPIED_FIELDS)[number]) => (copied ? copied.texts[field] : brand?.[field]);

  /** Cuando marca y fabricante son lo mismo: rellena nombre y descripciones con los del fabricante. */
  function copyFromManufacturer(event: MouseEvent<HTMLButtonElement>) {
    const form = event.currentTarget.form;
    if (!form) return;
    const data = new FormData(form);
    const manufacturerId = Number(data.get("manufacturer_id"));
    if (!manufacturerId) {
      setCopyMessage({ text: "Elige primero un fabricante.", error: true });
      return;
    }
    const hasText = COPIED_FIELDS.some((field) => String(data.get(field) ?? "").trim() !== "");
    if (hasText && !window.confirm("Se sustituirán el nombre y las descripciones de la marca por los del fabricante. ¿Continuar?")) {
      return;
    }

    startCopy(async () => {
      const result = await getManufacturerTexts(manufacturerId);
      if ("error" in result) {
        setCopyMessage({ text: result.error, error: true });
        return;
      }
      setCopied((previous) => ({ texts: result, version: (previous?.version ?? 0) + 1 }));
      setCopyMessage({ text: `Copiado de «${result.name}». Revisa los textos y guarda.` });
    });
  }

  return (
    <ApiForm action={action} cancelHref={RESOURCES.brands.path} allowStay>
      {(errors) => (
        <>
          <Field
            key={`name-${copied?.version ?? 0}`}
            label="Nombre"
            name="name"
            defaultValue={value("name") ?? undefined}
            error={errors.name}
            maxLength={150}
            required
          />
          <SelectField
            label="Fabricante"
            name="manufacturer_id"
            options={manufacturers}
            placeholder="Elige un fabricante"
            defaultValue={brand?.manufacturer_id ?? ""}
            error={errors.manufacturer_id}
            required
          />
          <div className={styles.copy}>
            <Button type="button" variant="secondary" small onClick={copyFromManufacturer} disabled={copying}>
              {copying ? "Copiando…" : "Copiar nombre y descripciones del fabricante"}
            </Button>
            <span className={copyMessage?.error ? styles.copyError : styles.copyHint} role="status">
              {copyMessage?.text ?? "Para cuando la marca y el fabricante son lo mismo."}
            </span>
          </div>
          {brand && (
            <StatusField
              active={brand.active}
              canChange={canChangeStatus}
              ending="as"
              error={errors.active}
              warning={`Al guardar, la marca quedará inactiva y con ella ${countOf(brand.active_products ?? 0, "producto activo", "productos activos")}. Al reactivarla, cada producto recuperará su propio estado.`}
            />
          )}
          <HtmlEditor
            key={`short-${copied?.version ?? 0}`}
            label="Descripción corta"
            name="short_description"
            defaultValue={value("short_description")}
            error={errors.short_description}
            rows={4}
            maxLength={MAX_LENGTHS.short_description}
          />
          <HtmlEditor
            key={`long-${copied?.version ?? 0}`}
            label="Descripción larga"
            name="long_description"
            defaultValue={value("long_description")}
            error={errors.long_description}
            rows={10}
            maxLength={MAX_LENGTHS.long_description}
          />
        </>
      )}
    </ApiForm>
  );
}
