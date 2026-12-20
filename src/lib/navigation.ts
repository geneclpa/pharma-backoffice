/**
 * Secciones del panel y quién puede verlas.
 *
 * Es la ÚNICA fuente de verdad: de aquí salen el menú lateral y la
 * protección de cada página. Para añadir una sección basta con
 * añadir una línea.
 */

import type { Role } from "./session";

export type NavItem = {
  href: string;
  label: string;
  roles: readonly Role[];
};

const ALL: readonly Role[] = ["admin", "user"];
const ADMIN: readonly Role[] = ["admin"];

export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "Inicio", roles: ALL },
  { href: "/productos", label: "Productos", roles: ALL },
  { href: "/productos/importar", label: "Importar productos", roles: ALL },
  { href: "/control-sku", label: "Control de SKU", roles: ALL },
  { href: "/fabricantes", label: "Fabricantes", roles: ALL },
  { href: "/marcas", label: "Marcas", roles: ALL },
  { href: "/tiendas", label: "Tiendas", roles: ADMIN },
  { href: "/usuarios", label: "Usuarios", roles: ADMIN },
];

/** Secciones que puede ver un rol. */
export function navItemsFor(role: Role): NavItem[] {
  return NAV_ITEMS.filter((item) => item.roles.includes(role));
}

/**
 * Sección a la que pertenece una ruta: la más concreta que coincida.
 * "/productos/importar" es "Importar productos", no "Productos";
 * "/productos/164238" sí es "Productos".
 */
export function activeHref(pathname: string): string | undefined {
  return NAV_ITEMS.map((item) => item.href)
    .filter((href) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)))
    .sort((a, b) => b.length - a.length)[0];
}

/** Busca una sección por su ruta. */
export function getNavItem(href: string): NavItem {
  const item = NAV_ITEMS.find((i) => i.href === href);
  if (!item) throw new Error(`Sección no registrada en NAV_ITEMS: ${href}`);
  return item;
}
