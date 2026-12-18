/**
 * Máximo de caracteres de cada campo.
 *
 * Deben coincidir con los de la API:
 *  - descripciones: HtmlService::MAX_LENGTHS (caracteres visibles, sin HTML)
 *  - nombre, meta título y meta descripción: ProductController (texto plano)
 */
export const MAX_LENGTHS = {
  short_description: 800,
  long_description: 15000,
  product_name: 250,
  sku: 100,
  meta_title: 70,
  meta_description: 160,
} as const;
