"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { deleteResource, readFields, readStatus, resourceUrl, saveResource, toFormState } from "@/lib/crud";
import type { FormState } from "@/lib/form-state";
import { RESOURCES } from "@/lib/resources";
import type { Shop } from "@/lib/types";

const { api: apiPath, path } = RESOURCES.shops;
const FIELDS = ["name", "url"] as const;

/**
 * Resultado de crear una tienda o renovar su clave. La clave solo viaja en
 * esta respuesta: nunca va en la dirección de la página, que queda en el historial.
 */
export type ShopKeyState = FormState & { key?: string };

type ShopWithKey = Shop & { key: string };

/** Alta de una tienda: devuelve su clave para mostrarla una sola vez. */
export async function createShop(_prev: FormState, formData: FormData): Promise<ShopKeyState> {
  try {
    const { data } = await api.post<ShopWithKey>(apiPath, readFields(formData, FIELDS));
    return { key: data.key };
  } catch (error) {
    return toFormState(error);
  }
}

/** Cambia nombre, dirección y estado. */
export async function updateShop(id: number, _prev: FormState, formData: FormData) {
  return saveResource(apiPath, id, { ...readFields(formData, FIELDS), ...readStatus(formData) }, path);
}

/** Crea una clave nueva; la anterior deja de funcionar al momento. */
export async function renewShopKey(id: number, _prev: ShopKeyState): Promise<ShopKeyState> {
  try {
    const { data } = await api.put<ShopWithKey>(`${resourceUrl(apiPath, id)}/key`, {});
    revalidatePath(`${path}/${id}`); // para que se vea el final de la clave nueva
    return { key: data.key };
  } catch (error) {
    return toFormState(error);
  }
}

export async function deleteShop(id: number, _prev: FormState) {
  return deleteResource(apiPath, id, path);
}
