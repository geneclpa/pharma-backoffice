"use client";

import ApiForm from "@/components/ui/ApiForm";
import Field from "@/components/ui/Field";
import HtmlEditor from "@/components/ui/HtmlEditor";
import type { FormAction } from "@/lib/form-state";
import { MAX_LENGTHS } from "@/lib/limits";
import { RESOURCES } from "@/lib/resources";
import type { Manufacturer } from "@/lib/types";

type Props = {
  action: FormAction;
  /** Sin fabricante = alta; con fabricante = edición. */
  manufacturer?: Manufacturer;
};

export default function ManufacturerForm({ action, manufacturer }: Props) {
  return (
    <ApiForm action={action} cancelHref={RESOURCES.manufacturers.path} allowStay>
      {(errors) => (
        <>
          <Field
            label="Nombre"
            name="name"
            defaultValue={manufacturer?.name}
            error={errors.name}
            maxLength={150}
            required
          />
          <Field
            label="Sitio web"
            name="website"
            type="url"
            placeholder="https://"
            defaultValue={manufacturer?.website ?? ""}
            error={errors.website}
          />
          <HtmlEditor
            label="Descripción corta"
            name="short_description"
            defaultValue={manufacturer?.short_description}
            error={errors.short_description}
            rows={4}
            maxLength={MAX_LENGTHS.short_description}
          />
          <HtmlEditor
            label="Descripción larga"
            name="long_description"
            defaultValue={manufacturer?.long_description}
            error={errors.long_description}
            rows={10}
            maxLength={MAX_LENGTHS.long_description}
          />
        </>
      )}
    </ApiForm>
  );
}
