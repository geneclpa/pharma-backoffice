"use client";
/**
 * Miniatura que, al hacer clic, se amplía en una ventana encima de la página.
 * Se cierra con la ✕, con la tecla Esc o haciendo clic fuera de la imagen.
 *
 * Si forma parte de un grupo de imágenes, en la ventana se puede pasar a la
 * anterior o la siguiente con las flechas de los lados, con las teclas ← y →
 * o deslizando el dedo.
 */

import { useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import styles from "./ZoomableImage.module.css";

export type ZoomImage = {
  src: string;
  /** Texto alternativo; también se muestra como pie de la imagen ampliada. */
  alt: string;
};

type Props = {
  /** Todas las imágenes del grupo, en orden. */
  images: ZoomImage[];
  /** Posición, dentro de images, de la que se ve en esta miniatura. */
  index?: number;
  /** Clase de la miniatura (tamaño, bordes…), la decide quien la usa. */
  className?: string;
};

/** Píxeles que hay que deslizar el dedo para cambiar de imagen. */
const SWIPE_DISTANCE = 50;

export default function ZoomableImage({ images, index = 0, className }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const swipeStart = useRef<number | null>(null);
  const [current, setCurrent] = useState(index);

  const thumbnail = images[index];
  const total = images.length;
  // Si la lista ha cambiado con la ventana abierta, no salirse de ella.
  const shown = images[Math.min(current, total - 1)] ?? thumbnail;
  const position = Math.min(current, total - 1);

  function open() {
    setCurrent(index);
    dialogRef.current?.showModal();
  }

  const close = () => dialogRef.current?.close();

  // Después de la última vuelve a la primera, y al revés.
  const go = (step: number) => setCurrent((total + position + step) % total);

  // Un clic en el fondo oscuro (el propio <dialog>, no su contenido) cierra.
  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) close();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (total < 2) return;
    if (event.key === "ArrowLeft") go(-1);
    if (event.key === "ArrowRight") go(1);
  }

  function onPointerDown(event: PointerEvent) {
    swipeStart.current = event.pointerType === "mouse" ? null : event.clientX;
  }

  function onPointerUp(event: PointerEvent) {
    if (swipeStart.current === null || total < 2) return;
    const distance = event.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(distance) >= SWIPE_DISTANCE) go(distance < 0 ? 1 : -1);
  }

  if (!thumbnail) return null;

  return (
    <>
      <button type="button" className={styles.trigger} onClick={open} title="Ampliar imagen">
        {/* Imágenes externas o de la API: <img> normal, sin optimizar. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={thumbnail.src} alt={thumbnail.alt} className={className} />
      </button>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        onClick={closeOnBackdrop}
        onKeyDown={onKeyDown}
        aria-label="Imagen ampliada"
      >
        <button type="button" className={styles.close} onClick={close} aria-label="Cerrar">
          ✕
        </button>

        {total > 1 && (
          <>
            <button type="button" className={`${styles.arrow} ${styles.previous}`} onClick={() => go(-1)} aria-label="Imagen anterior">
              ‹
            </button>
            <button type="button" className={`${styles.arrow} ${styles.next}`} onClick={() => go(1)} aria-label="Imagen siguiente">
              ›
            </button>
          </>
        )}

        <figure className={styles.figure} onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={shown.src} alt={shown.alt} className={styles.full} draggable={false} />
          <figcaption className={styles.caption}>
            {total > 1 && (
              <span className={styles.counter} aria-live="polite">
                {position + 1} / {total}
              </span>
            )}
            {shown.alt}
          </figcaption>
        </figure>
      </dialog>
    </>
  );
}
