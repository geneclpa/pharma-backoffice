"use client";

import ApiForm from "@/components/ui/ApiForm";
import Field from "@/components/ui/Field";
import StatusField from "@/components/ui/StatusField";
import type { FormAction } from "@/lib/form-state";
import { RESOURCES } from "@/lib/resources";
import type { Shop } from "@/lib/types";

/** Longitudes máximas (deben coincidir con la API). */
const LIMITS = { name: 150, url: 255 };

type Props = {
  action: FormAction;
  /** Sin tienda = alta; con tienda = edición. */
  shop?: Shop;
};

export default function ShopForm({ action, shop }: Props) {
  return (
    <ApiForm
      action={action}
      cancelHref={RESOURCES.shops.path}
      submitLabel={shop ? "Guardar" : "Crear tienda y ver su clave"}
    >
      {(errors) => (
        <>
          <Field
            label="Nombre"
            name="name"
            defaultValue={shop?.name}
            error={errors.name}
            maxLength={LIMITS.name}
            hint="El del cliente o el de su tienda, para reconocerla."
            required
          />
          <Field
            label="Dirección web (opcional)"
            name="url"
            type="url"
            defaultValue={shop?.url ?? ""}
            error={errors.url}
            maxLength={LIMITS.url}
            placeholder="https://www.mitienda.com"
          />
          {shop && (
            <StatusField
              active={shop.active}
              ending="as"
              error={errors.active}
              warning="Al guardar, la clave dejará de funcionar y la tienda no podrá sincronizar. Lo que ya tenga publicado no cambia, y podrás reactivarla con la misma clave."
              canChange
            />
          )}
        </>
      )}
    </ApiForm>
  );
}
