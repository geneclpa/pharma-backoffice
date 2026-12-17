/**
 * Estado que devuelve una acción de formulario cuando algo sale mal.
 * Se usa tanto en el servidor (acciones) como en el navegador (formularios),
 * por eso vive en un archivo sin código de servidor.
 */

export type FormState = {
  /** Mensaje general, p. ej. "Los datos enviados no son válidos". */
  message?: string;
  /** Errores por campo, tal como los devuelve la API. */
  errors?: Record<string, string>;
};

export const EMPTY_FORM_STATE: FormState = {};

/** Firma común de las acciones de formulario. */
export type FormAction = (prev: FormState, formData: FormData) => Promise<FormState>;
