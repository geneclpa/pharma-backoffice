/**
 * Rutas de la sesión que usan tanto el servidor como el navegador.
 * Va en un archivo aparte, sin código de servidor, para poder
 * importarlo desde componentes "use client".
 */

/** Ruta que renueva la sesión mientras se trabaja (ver SessionKeeper). */
export const SESSION_RENEW_PATH = "/session/renew";
