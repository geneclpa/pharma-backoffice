/**
 * Prepara en el navegador una imagen elegida desde el ordenador:
 * la reduce al tamaño máximo con el que la API guarda las imágenes
 * y la convierte a WebP. Así se envía mucho menos peso al servidor.
 *
 * Devuelve un "data URL" (la imagen escrita como texto), que sirve
 * a la vez para la vista previa y para enviarla a la API.
 */

import { IMAGE_ACCEPT, IMAGE_MAX_FILE_MB, IMAGE_MAX_SIDE } from "./limits";

const QUALITY = 0.92;

export async function resizeImageFile(file: File): Promise<string> {
  if (!IMAGE_ACCEPT.split(",").includes(file.type)) {
    throw new Error("Formato no admitido. Usa JPG, PNG, WebP, AVIF o GIF.");
  }
  if (file.size > IMAGE_MAX_FILE_MB * 1024 * 1024) {
    throw new Error(`El archivo pesa más de ${IMAGE_MAX_FILE_MB} MB.`);
  }

  let bitmap: ImageBitmap;
  try {
    // Respeta la orientación de las fotos de móvil (datos EXIF).
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("No se pudo leer la imagen. ¿El archivo está dañado?");
  }

  // Solo se reduce: nunca se agranda una imagen pequeña.
  const scale = Math.min(1, IMAGE_MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Tu navegador no permite procesar imágenes.");
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  // Algunos navegadores antiguos no saben crear WebP: entonces se usa JPG.
  let blob = await toBlob(canvas, "image/webp");
  if (!blob || blob.type !== "image/webp") blob = await toBlob(canvas, "image/jpeg");
  if (!blob) throw new Error("No se pudo convertir la imagen.");

  return readAsDataUrl(blob);
}

function toBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, QUALITY));
}

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("No se pudo leer la imagen convertida."));
    reader.readAsDataURL(blob);
  });
}
