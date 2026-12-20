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

/** Dirección de la ficha de un elemento, p. ej. editHref("/productos", "ABC 1"). */
export function editHref(listPath: string, key: string | number): string {
  return `${listPath}/${encodeURIComponent(String(key))}`;
}
