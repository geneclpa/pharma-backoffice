/**
 * Usuario conectado y control de acceso a las páginas.
 */

import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { api } from "./api";
import { getNavItem, type NavItem } from "./navigation";
import type { Role } from "./session";

export type CurrentUser = {
  id: number;
  name: string;
  email: string;
  role: Role;
  active: number;
};

/**
 * Pide a la API quién es el usuario de la sesión (GET /me).
 *
 * Es la comprobación de verdad: la API valida la firma del token.
 * `cache` hace que, aunque la llamen el layout y la página, solo se
 * pregunte una vez por cada carga de página.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser> => {
  const { data } = await api.get<{ user: CurrentUser }>("/api/v1/me");
  if (Number(data.user.active) !== 1) redirect("/logout");
  return data.user;
});

/**
 * Protege una página: si el rol del usuario no está entre los permitidos
 * para esa sección (según NAV_ITEMS), lo envía al inicio.
 * Devuelve la sección para reutilizar su nombre como título.
 */
export async function requirePageAccess(href: string): Promise<NavItem> {
  const item = getNavItem(href);
  const user = await getCurrentUser();
  if (!item.roles.includes(user.role)) redirect("/");
  return item;
}

/**
 * ¿Es administrador? Solo él puede eliminar, activar y desactivar productos,
 * marcas y fabricantes. La API también lo comprueba.
 */
export async function isAdminUser(): Promise<boolean> {
  return (await getCurrentUser()).role === "admin";
}
