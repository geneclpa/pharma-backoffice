/**
 * Recuento de caracteres. Solo funciona en el navegador (usa DOMParser).
 */

/** Caracteres de un texto plano (los emojis cuentan como 1, igual que en PHP). */
export function countChars(text: string): number {
  return [...text].length;
}

/**
 * Caracteres que ve el lector en un HTML: sin etiquetas y con los espacios
 * seguidos contados como uno. Misma regla que HtmlService::visibleLength() de la API.
 */
export function countVisibleChars(html: string): number {
  if (html.trim() === "") return 0;

  const doc = new DOMParser().parseFromString(html, "text/html");
  // La API elimina estas etiquetas al guardar: no cuentan.
  doc.body.querySelectorAll("script, style").forEach((el) => el.remove());

  return countChars((doc.body.textContent ?? "").replace(/\s+/g, " ").trim());
}
