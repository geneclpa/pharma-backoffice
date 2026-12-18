/**
 * Dónde vive cada recurso: su ruta en la API y su página en el panel.
 * Un único sitio para no repetir estas direcciones.
 */

export const RESOURCES = {
  manufacturers: { api: "/api/v1/manufacturers", path: "/fabricantes" },
  brands: { api: "/api/v1/brands", path: "/marcas" },
  products: { api: "/api/v1/products", path: "/productos" },
} as const;
