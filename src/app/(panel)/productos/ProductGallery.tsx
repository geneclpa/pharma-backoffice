"use client";
/**
 * Galería de la vista previa del producto, como en la ficha de una tienda:
 * una imagen grande y debajo las miniaturas. Al pulsar una miniatura pasa a
 * verse en grande; al pulsar la grande se amplía (con flechas para pasar).
 */

import { useState } from "react";
import ZoomableImage, { type ZoomImage } from "@/components/ui/ZoomableImage";
import styles from "./ProductPreview.module.css";

export default function ProductGallery({ images }: { images: ZoomImage[] }) {
  const [selected, setSelected] = useState(0);

  if (images.length === 0) {
    return <div className={styles.noImage}>Sin imágenes</div>;
  }

  return (
    <div className={styles.gallery}>
      <ZoomableImage
        // Al cambiar de imagen se vuelve a crear, para que la ampliada empiece por ella.
        key={selected}
        images={images}
        index={selected}
        className={styles.mainImage}
      />
      {images.length > 1 && (
        <ul className={styles.thumbs}>
          {images.map((image, i) => (
            <li key={`${i}-${image.src}`}>
              <button
                type="button"
                className={i === selected ? `${styles.thumb} ${styles.thumbActive}` : styles.thumb}
                onClick={() => setSelected(i)}
                aria-label={`Ver imagen ${i + 1} de ${images.length}`}
                aria-pressed={i === selected}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- imágenes de la API, ya optimizadas */}
                <img src={image.src} alt="" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
