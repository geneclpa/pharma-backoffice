/**
 * Usuarios: roles y límites (deben coincidir con la API).
 */

import type { Role } from "./session";

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Administrador",
  user: "Editor",
};

export const ROLE_OPTIONS = (Object.keys(ROLE_LABELS) as Role[]).map((value) => ({
  value,
  label: ROLE_LABELS[value],
}));

export const ROLE_HINT =
  "Editor: productos y control de SKU. Administrador: además fabricantes, marcas y usuarios.";

/** Aviso al escribir y al guardar si las dos contraseñas son distintas. */
export const PASSWORD_MISMATCH = "Las contraseñas no coinciden.";

/** Longitudes de la tabla users y mínimo de la contraseña (UserController). */
export const USER_LIMITS = { name: 100, email: 150, passwordMin: 12 } as const;
