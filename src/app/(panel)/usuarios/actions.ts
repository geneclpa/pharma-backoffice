"use server";

import { api } from "@/lib/api";
import { readFields, resourceUrl, runAction, saveResource } from "@/lib/crud";
import type { FormState } from "@/lib/form-state";
import { RESOURCES, editHref } from "@/lib/resources";
import { PASSWORD_MISMATCH } from "@/lib/users";

const { api: apiPath, path } = RESOURCES.users;

/**
 * Lee la contraseña y su repetición. La contraseña no se recorta:
 * los espacios forman parte de ella.
 */
function readPassword(formData: FormData): { password: string; error?: FormState } {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("password_confirm") ?? "");
  if (password !== confirm) {
    return {
      password,
      error: {
        message: "Revisa los campos marcados.",
        errors: { password_confirm: PASSWORD_MISMATCH },
      },
    };
  }
  return { password };
}

/** Alta de un usuario. */
export async function createUser(_prev: FormState, formData: FormData) {
  const { password, error } = readPassword(formData);
  if (error) return error;
  const { name, email, role } = readFields(formData, ["name", "email", "role"]);
  return saveResource(apiPath, null, { name, email, role, password }, path);
}

/** Cambia nombre, rol y estado (el email no se puede cambiar). */
export async function updateUser(id: number, _prev: FormState, formData: FormData) {
  const { name, role } = readFields(formData, ["name", "role"]);
  return saveResource(apiPath, id, { name, role, active: formData.get("active") === "1" }, path);
}

/** Pone una contraseña nueva a un usuario. */
export async function changePassword(id: number, _prev: FormState, formData: FormData) {
  const { password, error } = readPassword(formData);
  if (error) return error;
  return runAction(
    () => api.put(`${resourceUrl(apiPath, id)}/password`, { password }),
    `${editHref(path, id)}?ok=contrasena`,
  );
}
