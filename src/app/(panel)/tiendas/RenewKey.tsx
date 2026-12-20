"use client";

import { useActionState, type FormEvent } from "react";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { renewShopKey, type ShopKeyState } from "./actions";
import ShopKey from "./ShopKey";
import styles from "./tiendas.module.css";

const EMPTY: ShopKeyState = {};

/** Muestra el final de la clave actual y permite cambiarla por otra. */
export default function RenewKey({ id, hint }: { id: number; hint: string }) {
  const [state, formAction, pending] = useActionState(renewShopKey.bind(null, id), EMPTY);

  function confirmRenew(event: FormEvent<HTMLFormElement>) {
    const question = "¿Renovar la clave? La actual dejará de funcionar al momento y habrá que poner la nueva en la tienda.";
    if (!window.confirm(question)) event.preventDefault();
  }

  return (
    <div className={styles.stack}>
      <p className={styles.text}>
        La clave actual termina en <strong>{hint}</strong>. Renuévala si se ha perdido o crees que la tiene alguien más.
      </p>
      {state.message && <Alert>{state.message}</Alert>}
      {state.key && <ShopKey key={state.key} value={state.key} />}
      <form action={formAction} onSubmit={confirmRenew}>
        <Button type="submit" variant="secondary" disabled={pending}>
          {pending ? "Renovando…" : "Renovar clave"}
        </Button>
      </form>
    </div>
  );
}
