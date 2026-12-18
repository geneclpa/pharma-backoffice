/**
 * Qué hacer después de guardar un formulario:
 *  - "back": volver al listado (lo normal),
 *  - "stay": quedarse en la ficha para seguir editando.
 * Lo envía el botón pulsado en ApiForm y lo leen las acciones de servidor.
 */

export type AfterSave = "back" | "stay";

/** Nombre del campo del formulario que lleva la elección. */
export const AFTER_SAVE_FIELD = "_after";

export function readAfterSave(formData: FormData): AfterSave {
  return formData.get(AFTER_SAVE_FIELD) === "stay" ? "stay" : "back";
}
