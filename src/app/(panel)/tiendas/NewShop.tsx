"use client";

import { useState } from "react";
import { LinkButton } from "@/components/ui/Button";
import type { FormState } from "@/lib/form-state";
import { RESOURCES } from "@/lib/resources";
import { createShop } from "./actions";
import ShopForm from "./ShopForm";
import ShopKey from "./ShopKey";
import styles from "./tiendas.module.css";

/** Alta en dos pasos: el formulario y, una vez creada, su clave. */
export default function NewShop() {
  const [key, setKey] = useState<string>();

  async function create(prev: FormState, formData: FormData): Promise<FormState> {
    const result = await createShop(prev, formData);
    setKey(result.key);
    return result;
  }

  if (key === undefined) return <ShopForm action={create} />;

  return (
    <div className={styles.stack}>
      <ShopKey value={key} />
      <LinkButton href={RESOURCES.shops.path}>Ya la he copiado: ir al listado</LinkButton>
    </div>
  );
}
