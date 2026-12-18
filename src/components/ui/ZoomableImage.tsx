"use client";
/**
 * Miniatura que, al hacer clic, se amplía en una ventana encima de la página.
 * Se cierra con la ✕, con la tecla Esc o haciendo clic fuera de la imagen.
 */

import { useRef, type MouseEvent } from "react";
import styles from "./ZoomableImage.module.css";

type Props = {
  src: string;
  /** Texto alternativo; también se muestra como pie de la imagen ampliada. */
  alt: string;
  /** Clase de la miniatura (tamaño, bordes…), la decide quien la usa. */
  className?: string;
};

export default function ZoomableImage({ src, alt, className }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const open = () => dialogRef.current?.showModal();
  const close = () => dialogRef.current?.close();

  // Un clic en el fondo oscuro (el propio <dialog>, no su contenido) cierra.
  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) close();
  }

  return (
    <>
      <button type="button" className={styles.trigger} onClick={open} title="Ampliar imagen">
        {/* Imágenes externas o de la API: <img> normal, sin optimizar. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className={className} />
      </button>

      <dialog ref={dialogRef} className={styles.dialog} onClick={closeOnBackdrop} aria-label="Imagen ampliada">
        <button type="button" className={styles.close} onClick={close} aria-label="Cerrar">
          ✕
        </button>
        <figure className={styles.figure}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt} className={styles.full} />
          {alt && <figcaption className={styles.caption}>{alt}</figcaption>}
        </figure>
      </dialog>
    </>
  );
}
