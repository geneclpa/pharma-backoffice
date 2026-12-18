/**
 * Lectura de archivos del ordenador en el navegador.
 */

/** Lee un archivo como "data URL" (data:tipo;base64,...). */
export function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("No se pudo leer el archivo."));
    reader.readAsDataURL(blob);
  });
}

/** Lee un archivo y devuelve solo su contenido en base64 (sin el prefijo "data:"). */
export async function readAsBase64(blob: Blob): Promise<string> {
  const dataUrl = await readAsDataUrl(blob);
  return dataUrl.slice(dataUrl.indexOf(",") + 1);
}
