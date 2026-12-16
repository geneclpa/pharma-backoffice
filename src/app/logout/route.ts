/**
 * GET /logout
 *
 * Lo usa el cliente de la API cuando el token ya no vale (caducado,
 * usuario desactivado…). Las páginas no pueden borrar cookies mientras
 * se dibujan, así que redirigen aquí, se borra la cookie y se vuelve al login.
 *
 * El botón "Cerrar sesión" usa la acción `logout` (POST), no esta ruta.
 */

import { redirect } from "next/navigation";
import { clearToken } from "@/lib/session";

export async function GET() {
  await clearToken();
  redirect("/login");
}
