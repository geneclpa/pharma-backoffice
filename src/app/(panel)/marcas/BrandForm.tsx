"use client";

import ApiForm from "@/components/ui/ApiForm";
import Field from "@/components/ui/Field";
import HtmlEditor from "@/components/ui/HtmlEditor";
import SelectField, { type SelectOption } from "@/components/ui/SelectField";
import type { FormAction } from "@/lib/form-state";
import { MAX_LENGTHS } from "@/lib/limits";
import { RESOURCES } from "@/lib/resources";
import type { Brand } from "@/lib/types";

type Props = {
  action: FormAction;
  /** Fabricantes para el desplegable (se ve el nombre, se envía el id). */
  manufacturers: SelectOption[];
  /** Sin marca = alta; con marca = edición. */
  brand?: Brand;
};

export default function BrandForm({ action, manufacturers, brand }: Props) {
  return (
    <ApiForm action={action} cancelHref={RESOURCES.brands.path} allowStay>
      {(errors) => (
        <>
          <Field
            label="Nombre"
            name="name"
            defaultValue={brand?.name}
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
          <HtmlEditor
            label="Descripción corta"
            name="short_description"
            defaultValue={brand?.short_description}
            error={errors.short_description}
            rows={4}
            maxLength={MAX_LENGTHS.short_description}
          />
          <HtmlEditor
            label="Descripción larga"
            name="long_description"
            defaultValue={brand?.long_description}
            error={errors.long_description}
            rows={10}
            maxLength={MAX_LENGTHS.long_description}
          />
        </>
      )}
    </ApiForm>
  );
}
