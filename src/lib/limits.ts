/**
 * Máximo de caracteres de cada campo.
 *
 * Deben coincidir con los de la API:
 *  - descripciones: HtmlService::MAX_LENGTHS (caracteres visibles, sin HTML)
 *  - meta descripción: ProductController (texto plano)
 */
export const MAX_LENGTHS = {
  short_description: 800,
  long_description: 15000,
  meta_description: 160,
} as const;
