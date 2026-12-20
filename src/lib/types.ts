import type { Role } from "./session";
import type { WithStatus } from "./status";

/**
 * Forma de los datos que devuelve la API.
 */

export type Manufacturer = WithStatus & {
  id: number;
  name: string;
  slug: string;
  short_description: string | null;
  long_description: string | null;
  website: string | null;
  created_by_name: string | null;
  created_at: string;
  updated_at: string;
  /** Marcas y productos que se desactivarían con él (solo en la ficha). */
  active_brands?: number;
  active_products?: number;
};

export type Brand = WithStatus & {
  id: number;
  name: string;
  slug: string;
  short_description: string | null;
  long_description: string | null;
  created_by_name: string | null;
  manufacturer_id: number;
  manufacturer_name: string;
  created_at: string;
  updated_at: string;
  /** Productos que se desactivarían con la marca (solo en la ficha). */
  active_products?: number;
};

export type ProductImage = {
  id: number;
  url_webp: string | null;
  url_jpg: string | null;
  alt_text: string | null;
  /** Orden dentro del producto (1 = principal). */
  position?: number;
  original_url?: string | null;
  /** "error" si la API no pudo descargarla. */
  status?: "pending" | "processed" | "error";
  error_message?: string | null;
};

export type Product = WithStatus & {
  id: number;
  sku: string;
  name: string;
  /** Parte de la dirección del producto en las tiendas, p. ej. "aposan-suero-250ml". */
  slug: string | null;
  short_description: string | null;
  long_description: string | null;
  meta_title: string | null;
  meta_description: string | null;
  /** Nombre de quien lo creó (null si ese usuario ya no existe). */
  created_by_name: string | null;
  created_at: string;
  updated_at: string;
  brand_id: number;
  brand_name: string;
  manufacturer_id: number;
  manufacturer_name: string;
  images: ProductImage[];
};

/** Estado de un SKU dentro del rango de control. */
export type SkuStatus = "pending" | "uploaded" | "discarded";

export type SkuRecord = {
  sku: number;
  status: SkuStatus;
  /** Motivo del descarte. */
  notes: string | null;
  uploaded_at: string | null;
  updated_at: string;
  /** Nombre del producto si está subido. */
  product_name: string | null;
};

export type SkuSummary = {
  total: number;
  uploaded: number;
  pending: number;
  discarded: number;
  /** Porcentaje subido (0-100). */
  progress: number;
};

export type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
  /** 1 = activo, 0 = desactivado (no puede iniciar sesión). */
  active: number;
  created_at: string;
  /** Último inicio de sesión (solo en el listado). */
  last_login?: string | null;
};

/** Tienda de un cliente, que lee el catálogo con su clave. */
export type Shop = {
  id: number;
  name: string;
  url: string | null;
  /** Últimos caracteres de la clave, para reconocerla (la clave no se guarda). */
  key_hint: string;
  /** 1 = su clave funciona, 0 = anulada. */
  active: number;
  last_used_at: string | null;
  created_by_name: string | null;
  created_at: string;
  updated_at: string;
};

/** Cuántos hay en total y cuántos están activos. */
export type StatusTotals = { total: number; active: number };

/** Totales del catálogo (GET /api/v1/stats). */
export type CatalogStats = {
  products: StatusTotals;
  brands: StatusTotals;
  manufacturers: StatusTotals;
  /** Solo llega para el rol admin. */
  users?: StatusTotals;
};

/** Resultado de importar un fichero (POST /api/v1/products/import). */
export type ImportResult = {
  file: string;
  sku: string | null;
  name?: string;
  status: "created" | "updated" | "error";
  images_total?: number;
  images_ok?: number;
  images_failed?: number;
  error: string | null;
};
