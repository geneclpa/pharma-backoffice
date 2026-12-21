"use client";
/**
 * Editor de las imágenes de un producto.
 *
 * - Imágenes actuales: se puede cambiar su texto alternativo o quitarlas.
 * - Imágenes nuevas: se pega su URL (la API la descarga al guardar) o se
 *   elige un archivo del ordenador (se reduce aquí mismo y se envía).
 *
 * - El orden se cambia con ↑ y ↓; la primera es la imagen principal.
 *
 * Nada cambia hasta pulsar "Guardar". La lista final viaja al servidor
 * como JSON en un campo oculto llamado "images" (en este orden).
 */

import { useState, type ChangeEvent } from "react";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import ZoomableImage, { type ZoomImage } from "@/components/ui/ZoomableImage";
import { resizeImageFile } from "@/lib/image-resize";
import { IMAGE_ACCEPT } from "@/lib/limits";
import type { ProductImage } from "@/lib/types";
import styles from "./ImagesEditor.module.css";

/** Máximo de caracteres del texto alternativo (columna de la base de datos). */
const ALT_MAX = 200;

/**
 * Peso máximo recomendado de las imágenes subidas en un mismo guardado
 * (la API acepta envíos de hasta 8 MB; se deja margen).
 */
const UPLOAD_WARN_BYTES = 7 * 1024 * 1024;

type Source = "url" | "file";

type Item = {
  /** Clave interna para React (no se envía). */
  key: string;
  /** Solo las imágenes actuales tienen id. */
  id?: number;
  /** Imagen actual: dirección para verla. */
  src?: string | null;
  status?: ProductImage["status"];
  errorMessage?: string | null;
  /** Imagen nueva: de dónde sale. */
  source?: Source;
  /** Imagen nueva desde una URL: dirección de la que descargarla. */
  url?: string;
  /** Imagen nueva desde el ordenador: imagen ya reducida, como data URL. */
  data?: string;
  fileName?: string;
  /** Mientras se reduce la imagen elegida. */
  processing?: boolean;
  fileError?: string;
  altText: string;
};

type Props = {
  images: ProductImage[];
  /** Errores de la API, con claves como "images.2.url". */
  errors: Record<string, string>;
};

let nextKey = 0;
const newKey = () => `new-${nextKey++}`;

function fromImage(image: ProductImage): Item {
  return {
    key: `img-${image.id}`,
    id: image.id,
    src: image.url_webp ?? image.url_jpg,
    status: image.status,
    errorMessage: image.error_message,
    altText: image.alt_text ?? "",
  };
}

/** Las imágenes nuevas aún vacías (sin URL ni archivo) no se envían. */
function isSent(item: Item) {
  if (item.id !== undefined) return true;
  return item.source === "file" ? Boolean(item.data) : (item.url ?? "").trim() !== "";
}

/** Lo que se envía a la API por cada imagen. */
function toPayload(item: Item) {
  const altText = item.altText.trim() || null;
  if (item.id !== undefined) return { id: item.id, alt_text: altText };
  if (item.source === "file") return { data: item.data, alt_text: altText };
  return { url: (item.url ?? "").trim(), alt_text: altText };
}

/** Vista previa de una imagen, sea actual o nueva. */
function previewOf(item: Item) {
  if (item.id !== undefined) return item.src;
  return item.source === "file" ? item.data : item.url?.trim();
}

const formatMb = (bytes: number) => (bytes / 1024 / 1024).toLocaleString("es", { maximumFractionDigits: 1 });

export default function ImagesEditor({ images, errors }: Props) {
  const [items, setItems] = useState<Item[]>(() => images.map(fromImage));

  const sent = items.filter(isSent);
  // Los errores de la API vienen por posición en la lista enviada.
  const errorFor = (item: Item, field: string) => {
    const index = sent.indexOf(item);
    return index === -1 ? undefined : errors[`images.${index}.${field}`];
  };

  const update = (key: string, changes: Partial<Item>) =>
    setItems((current) => current.map((item) => (item.key === key ? { ...item, ...changes } : item)));
  const remove = (key: string) => setItems((current) => current.filter((item) => item.key !== key));
  /** Mueve una imagen un puesto arriba (-1) o abajo (+1). */
  const move = (index: number, step: -1 | 1) =>
    setItems((current) => {
      const target = index + step;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  const add = () =>
    setItems((current) => [...current, { key: newKey(), source: "url", url: "", altText: "" }]);

  async function pickFile(key: string, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    update(key, { processing: true, fileError: undefined, data: undefined, fileName: file.name });
    try {
      update(key, { data: await resizeImageFile(file), processing: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : "No se pudo preparar la imagen.";
      update(key, { processing: false, fileError: message, fileName: undefined });
    }
    // Permite volver a elegir el mismo archivo.
    event.target.value = "";
  }

  // Los data URL son texto: su longitud es (casi) el peso que viaja.
  const uploadBytes = sent.reduce((total, item) => total + (item.data?.length ?? 0), 0);

  // Las imágenes que se pueden ver, en su orden: al ampliar una se pasa a las demás.
  const gallery: (ZoomImage & { key: string })[] = items.flatMap((item, position) => {
    const src = previewOf(item);
    return src ? [{ key: item.key, src, alt: item.altText || `Imagen ${position + 1}` }] : [];
  });

  return (
    <div className={styles.editor}>
      <input type="hidden" name="images" value={JSON.stringify(sent.map(toPayload))} />

      {items.length === 0 && <p className={styles.empty}>Este producto no tiene imágenes.</p>}

      <ul className={styles.list}>
        {items.map((item, position) => {
          const isNew = item.id === undefined;
          const preview = previewOf(item);
          const fromFile = item.source === "file";

          return (
            <li key={item.key} className={styles.item}>
              <div className={styles.thumb}>
                {preview ? (
                  <ZoomableImage
                    images={gallery}
                    index={gallery.findIndex((image) => image.key === item.key)}
                    className={styles.image}
                  />
                ) : (
                  <span className={styles.placeholder}>
                    {!isNew ? "Sin imagen" : item.processing ? "Preparando…" : fromFile ? "Elige un archivo" : "Pega una URL"}
                  </span>
                )}
              </div>

              <div className={styles.fields}>
                <p className={styles.title}>
                  Imagen {position + 1}
                  {position === 0 && <span className={styles.main}>Principal</span>}
                  {isNew && (
                    <span className={styles.badge}>
                      Nueva · {fromFile ? "se subirá al guardar" : "se descargará al guardar"}
                    </span>
                  )}
                </p>

                {item.status === "error" && (
                  <p className={styles.failed}>
                    No se pudo descargar{item.errorMessage ? `: ${item.errorMessage}` : "."} Quítala y vuelve a
                    añadirla con otra URL.
                  </p>
                )}

                {isNew && (
                  <div className={styles.sources} role="group" aria-label="Origen de la imagen">
                    {(
                      [
                        ["url", "Desde una URL"],
                        ["file", "Desde el ordenador"],
                      ] as const
                    ).map(([source, label]) => (
                      <Button
                        key={source}
                        small
                        variant={item.source === source ? "primary" : "secondary"}
                        aria-pressed={item.source === source}
                        onClick={() => update(item.key, { source })}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                )}

                {isNew && !fromFile && (
                  <Field
                    label="URL de la imagen"
                    type="url"
                    placeholder="https://…"
                    value={item.url}
                    onChange={(e) => update(item.key, { url: e.target.value })}
                    error={errorFor(item, "url")}
                  />
                )}
                {isNew && fromFile && (
                  <Field
                    label="Archivo de imagen"
                    type="file"
                    accept={IMAGE_ACCEPT}
                    onChange={(e) => pickFile(item.key, e)}
                    disabled={item.processing}
                    hint={
                      item.fileName && item.data
                        ? `Elegida: ${item.fileName}`
                        : "JPG, PNG, WebP, AVIF o GIF. Se reduce a 1200 px antes de enviarla."
                    }
                    error={item.fileError ?? errorFor(item, "data")}
                  />
                )}
                <Field
                  label="Texto alternativo"
                  hint="Describe la imagen (para buscadores y lectores de pantalla)."
                  value={item.altText}
                  onChange={(e) => update(item.key, { altText: e.target.value })}
                  maxLength={ALT_MAX}
                  error={errorFor(item, "alt_text")}
                />
              </div>

              <div className={styles.actions}>
                <div className={styles.order}>
                  <Button
                    variant="secondary"
                    small
                    onClick={() => move(position, -1)}
                    disabled={position === 0}
                    aria-label={`Subir la imagen ${position + 1}`}
                    title="Subir"
                  >
                    ↑
                  </Button>
                  <Button
                    variant="secondary"
                    small
                    onClick={() => move(position, 1)}
                    disabled={position === items.length - 1}
                    aria-label={`Bajar la imagen ${position + 1}`}
                    title="Bajar"
                  >
                    ↓
                  </Button>
                </div>
                <Button variant="secondary" small onClick={() => remove(item.key)}>
                  Quitar
                </Button>
              </div>
            </li>
          );
        })}
      </ul>

      {uploadBytes > UPLOAD_WARN_BYTES && (
        <p className={styles.failed}>
          Las imágenes subidas desde el ordenador suman {formatMb(uploadBytes)} MB y el máximo por guardado es de
          unos {formatMb(UPLOAD_WARN_BYTES)} MB. Guarda algunas ahora y añade el resto después.
        </p>
      )}

      <div>
        <Button variant="secondary" onClick={add}>
          + Añadir imagen
        </Button>
      </div>
    </div>
  );
}
