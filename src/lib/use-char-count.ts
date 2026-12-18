"use client";

import { useState, type ChangeEvent } from "react";
import { countChars } from "./text";

type Element = HTMLInputElement | HTMLTextAreaElement;

/**
 * Lleva la cuenta de caracteres de un campo de texto.
 * Devuelve la cuenta y un onChange que la actualiza (y llama al onChange original).
 */
export function useCharCount<E extends Element>(
  defaultValue: unknown,
  onChange?: (event: ChangeEvent<E>) => void,
) {
  const [count, setCount] = useState(() => countChars(String(defaultValue ?? "")));

  function handleChange(event: ChangeEvent<E>) {
    setCount(countChars(event.target.value));
    onChange?.(event);
  }

  return { count, handleChange };
}
