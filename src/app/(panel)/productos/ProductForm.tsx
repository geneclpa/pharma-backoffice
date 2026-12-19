"use client";

import { useState } from "react";
import ApiForm from "@/components/ui/ApiForm";
import Field from "@/components/ui/Field";
import FormSection from "@/components/ui/FormSection";
import HtmlEditor from "@/components/ui/HtmlEditor";
import SelectField, { type SelectOption } from "@/components/ui/SelectField";
import StatusField from "@/components/ui/StatusField";
import TextAreaField from "@/components/ui/TextAreaField";
import type { FormAction } from "@/lib/form-state";
import { MAX_LENGTHS } from "@/lib/limits";
import { RESOURCES } from "@/lib/resources";
import type { Product } from "@/lib/types";
import type { BrandManufacturers } from "./brand-choices";
import ImagesEditor from "./ImagesEditor";

type Props = {
  action: FormAction;
  /** Marcas para el desplegable (se ve el nombre, se envía el id). */
  brands: SelectOption[];
  /** Fabricante de cada marca, para mostrarlo bajo el desplegable. */
  brandManufacturers: BrandManufacturers;
  /** Sin producto = alta; con producto = edición. */
  product?: Product;
  /** SKU con el que empezar un alta (p. ej. desde el control de SKU). */
  defaultSku?: string;
  /** ¿Puede cambiar el estado? (solo el admin) Por defecto, no. */
  canChangeStatus?: boolean;
};

export default function ProductForm({ action, brands, brandManufacturers, product, defaultSku, canChangeStatus = false }: Props) {
  const isEdit = product !== undefined;
  // Marca elegida ahora mismo, para mostrar su fabricante.
  const [brandId, setBrandId] = useState(product?.brand_id ? String(product.brand_id) : "");
  const manufacturer = brandManufacturers[Number(brandId)];

  return (
    <ApiForm action={action} cancelHref={RESOURCES.products.path} allowStay>
      {(errors) => (
        <>
          <FormSection title="Datos básicos">
            <Field
              label="SKU"
              name="sku"
              defaultValue={product?.sku ?? defaultSku}
              error={errors.sku}
              maxLength={MAX_LENGTHS.sku}
              // El SKU identifica al producto: no se cambia al editar.
              disabled={isEdit}
              hint={isEdit ? "El SKU no se puede cambiar." : "Código Nacional o SKU del producto."}
              required
            />
            <Field
              label="Nombre"
              name="name"
              defaultValue={product?.name}
              error={errors.name}
              maxLength={MAX_LENGTHS.product_name}
              counter
              required
            />
            <SelectField
              label="Marca"
              name="brand_id"
              options={brands}
              placeholder="Elige una marca"
              defaultValue={product?.brand_id ?? ""}
              onChange={(event) => setBrandId(event.target.value)}
              error={errors.brand_id}
              // El fabricante no se elige: viene dado por la marca.
              hint={manufacturer ? `Fabricante: ${manufacturer}` : "El fabricante se toma de la marca."}
              required
            />
            {product && (
              <StatusField
                active={product.active}
                canChange={canChangeStatus}
                ending="os"
                error={errors.active}
                warning="Al guardar, el producto quedará inactivo. No se borra nada: podrás reactivarlo cuando quieras."
              />
            )}
          </FormSection>

          <FormSection title="Descripciones">
            <HtmlEditor
              label="Descripción corta"
              name="short_description"
              defaultValue={product?.short_description}
              error={errors.short_description}
              rows={5}
              maxLength={MAX_LENGTHS.short_description}
            />
            <HtmlEditor
              label="Descripción larga"
              name="long_description"
              defaultValue={product?.long_description}
              error={errors.long_description}
              rows={14}
              maxLength={MAX_LENGTHS.long_description}
            />
          </FormSection>

          <FormSection title="SEO">
            <Field
              label="Slug (dirección del producto)"
              name="slug"
              defaultValue={product?.slug ?? ""}
              error={errors.slug}
              maxLength={MAX_LENGTHS.slug}
              placeholder="Se genera a partir del nombre"
              hint={
                isEdit
                  ? "Cámbialo solo si es necesario: cambia la dirección del producto en las tiendas. Vacío = se genera a partir del nombre."
                  : "Déjalo vacío para generarlo a partir del nombre. Se guarda en minúsculas, sin tildes ni espacios."
              }
            />
            <Field
              label="Meta título"
              name="meta_title"
              defaultValue={product?.meta_title ?? ""}
              error={errors.meta_title}
              maxLength={MAX_LENGTHS.meta_title}
              counter
              hint="Título que muestra Google. Si lo dejas vacío, la tienda suele usar el nombre."
            />
            <TextAreaField
              label="Meta descripción"
              name="meta_description"
              defaultValue={product?.meta_description ?? ""}
              error={errors.meta_description}
              maxLength={MAX_LENGTHS.meta_description}
              rows={3}
              counter
              hint="Texto que muestra Google bajo el título, sin HTML."
            />
          </FormSection>

          <FormSection title="Imágenes">
            <ImagesEditor images={product?.images ?? []} errors={errors} />
          </FormSection>
        </>
      )}
    </ApiForm>
  );
}
