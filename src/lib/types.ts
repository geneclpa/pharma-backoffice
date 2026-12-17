/**
 * Forma de los datos que devuelve la API.
 */

export type Manufacturer = {
  id: number;
  name: string;
  slug: string;
  short_description: string | null;
  long_description: string | null;
  website: string | null;
  active: number;
  created_by_name: string | null;
  created_at: string;
};

export type Brand = {
  id: number;
  name: string;
  slug: string;
  short_description: string | null;
  long_description: string | null;
  active: number;
  created_by_name: string | null;
  manufacturer_id: number;
  manufacturer_name: string;
};
