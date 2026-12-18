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
  slug: 270,
} as const;

/**
 * Imágenes de producto.
 * Deben coincidir con ImageService de la API (MAX_WIDTH/MAX_HEIGHT y
 * ALLOWED_MIME_TYPES).
 */
export const IMAGE_MAX_SIDE = 1200;
export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif";
/** Máximo del archivo original elegido en el ordenador (antes de reducirlo). */
export const IMAGE_MAX_FILE_MB = 25;

/** Máximo del texto de búsqueda de los listados (API: SearchHelper::MAX_LENGTH). */
export const SEARCH_MAX = 300;

/** Importación de fichas desde ficheros (API: ImportController). */
export const IMPORT_ACCEPT = ".txt,.odt";
export const IMPORT_MAX_FILE_MB = 5;

/** Tamaños de página que se pueden elegir en los listados (la API admite hasta 100). */
export const PAGE_SIZES = [20, 50, 100] as const;
export const DEFAULT_PAGE_SIZE = 20;
/** Cookie donde se recuerda el tamaño de página elegido (común a todos los listados). */
export const PAGE_SIZE_COOKIE = "page_size";
