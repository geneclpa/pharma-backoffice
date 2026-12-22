/**
 * Dónde vive cada recurso: su ruta en la API y su página en el panel.
 * Un único sitio para no repetir estas direcciones.
 */

export const RESOURCES = {
  manufacturers: { api: "/api/v1/manufacturers", path: "/fabricantes" },
  brands: { api: "/api/v1/brands", path: "/marcas" },
  products: { api: "/api/v1/products", path: "/productos" },
  users: { api: "/api/v1/users", path: "/usuarios" },
  shops: { api: "/api/v1/shops", path: "/tiendas" },
  skuControl: { api: "/api/v1/sku-control", path: "/control-sku" },
} as const;

/** Páginas de listado (las que recuerdan su búsqueda, ver list-memory.ts). */
export const LIST_PATHS: readonly string[] = Object.values(RESOURCES).map((resource) => resource.path);

/**
 * Marca de los enlaces que, desde el propio listado, piden verlo entero
 * («Quitar», página 1, «Todas las marcas»…), p. ej. "/productos?todos=1".
 * Así se distingue de llegar desde otra página, que recupera la búsqueda.
 */
export const SHOW_ALL_PARAM = "todos";

/** Dirección de la ficha de un elemento, p. ej. editHref("/productos", "ABC 1"). */
export function editHref(listPath: string, key: string | number): string {
  return `${listPath}/${encodeURIComponent(String(key))}`;
}
