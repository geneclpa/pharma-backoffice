"use client";
/**
 * Mantiene viva la sesión mientras se trabaja en el panel.
 *
 * - Cada pocos minutos, si hubo actividad (teclear, hacer clic), pregunta
 *   a /session/renew, que renueva el token cuando le queda poco.
 * - Al volver a esta pestaña también se comprueba.
 * - Si la sesión ya caducó, muestra un aviso con un enlace para entrar en
 *   otra pestaña. Así no se pierde lo que haya escrito en esta. Al volver
 *   con la sesión iniciada, el aviso desaparece solo.
 *
 * No dibuja nada mientras la sesión está bien.
 */

import { useEffect, useState } from "react";
import Alert from "@/components/ui/Alert";
import { SESSION_RENEW_PATH } from "@/lib/session-paths";
import styles from "./SessionKeeper.module.css";

/** Cada cuánto se comprueba la sesión si ha habido actividad. */
const CHECK_EVERY_MS = 5 * 60 * 1000;

/** Acciones del usuario que cuentan como "está trabajando". */
const ACTIVITY_EVENTS = ["pointerdown", "keydown"] as const;

export default function SessionKeeper() {
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    let active = false;
    const markActive = () => {
      active = true;
    };

    async function check() {
      try {
        const res = await fetch(SESSION_RENEW_PATH, { method: "POST", cache: "no-store" });
        const json: { active?: boolean } = await res.json();
        setExpired(json.active === false);
      } catch {
        // Sin conexión con el panel: se reintentará en la próxima comprobación.
      }
    }

    const timer = setInterval(() => {
      if (!active) return;
      active = false;
      check();
    }, CHECK_EVERY_MS);

    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };

    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, markActive, { passive: true }));
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, markActive));
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  if (!expired) return null;

  return (
    <div className={styles.banner}>
      <Alert>
        Tu sesión ha caducado. Para no perder lo que estás haciendo,{" "}
        <a href="/login" target="_blank" rel="noopener">
          inicia sesión en otra pestaña
        </a>{" "}
        y vuelve aquí para guardar.
      </Alert>
    </div>
  );
}
