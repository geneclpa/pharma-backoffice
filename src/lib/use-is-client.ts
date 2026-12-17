"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * false mientras la página se dibuja en el servidor y true en el navegador.
 * Sirve para usar herramientas que solo existen en el navegador (DOMParser…)
 * sin que el HTML del servidor y el del navegador dejen de coincidir.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
