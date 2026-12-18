import FormSection from "@/components/ui/FormSection";
import type { ProductImage } from "@/lib/types";
import styles from "./ProductImages.module.css";

/** Imágenes actuales del producto, solo para ver (la edición llega en el paso 4b). */
export default function ProductImages({ images }: { images: ProductImage[] }) {
  return (
    <FormSection title={`Imágenes (${images.length})`}>
      {images.length === 0 ? (
        <p className={styles.empty}>Este producto no tiene imágenes.</p>
      ) : (
        <ul className={styles.grid}>
          {images.map((image) => {
            const src = image.url_webp ?? image.url_jpg;
            return (
              <li key={image.id} className={styles.item}>
                {src ? (
                  // Imágenes servidas por la API: <img> normal, sin optimizar.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={src} alt={image.alt_text ?? ""} loading="lazy" className={styles.image} />
                ) : (
                  <span className={styles.missing}>Sin imagen</span>
                )}
                <span className={styles.alt}>{image.alt_text || "Sin texto alternativo"}</span>
              </li>
            );
          })}
        </ul>
      )}
    </FormSection>
  );
}
