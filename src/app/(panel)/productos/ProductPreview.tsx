/**
 * Vista previa de un producto: cómo quedaría en la tienda con sus textos e
 * imágenes, cómo saldría en Google y qué conviene revisar antes de subirlo.
 */

import Alert from "@/components/ui/Alert";
import CharCounter from "@/components/ui/CharCounter";
import RichText from "@/components/ui/RichText";
import type { ZoomImage } from "@/components/ui/ZoomableImage";
import { MAX_LENGTHS } from "@/lib/limits";
import { isInactive } from "@/lib/status";
import { countChars } from "@/lib/text";
import type { Product } from "@/lib/types";
import ProductGallery from "./ProductGallery";
import styles from "./ProductPreview.module.css";

/** Imágenes que se pueden mostrar, en su orden (las que fallaron no tienen dirección). */
function galleryImages(product: Product): ZoomImage[] {
  return [...product.images]
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    .flatMap((image) => {
      const src = image.url_webp ?? image.url_jpg;
      return src ? [{ src, alt: image.alt_text || product.name }] : [];
    });
}

/** Lo que conviene revisar antes de subir el producto a una tienda. */
function warnings(product: Product): string[] {
  const list: string[] = [];
  const meta = product.meta_description?.trim() ?? "";
  const metaTitle = product.meta_title?.trim() ?? "";
  const failed = product.images.filter((image) => image.status === "error" || !(image.url_webp ?? image.url_jpg));
  const noAlt = product.images.filter((image) => !image.alt_text?.trim());
  const texts = [product.name, metaTitle, meta, product.short_description, product.long_description].join(" ");

  // El estado real cuenta también el de su marca y su fabricante.
  if (isInactive(product.effective_active)) list.push("El producto está desactivado (o lo está su marca o su fabricante): no se sincroniza con las tiendas.");
  if (product.images.length === 0) list.push("No tiene imágenes.");
  if (failed.length > 0) list.push(`${failed.length} ${failed.length === 1 ? "imagen no se pudo descargar" : "imágenes no se pudieron descargar"}.`);
  if (noAlt.length > 0) list.push(`${noAlt.length} ${noAlt.length === 1 ? "imagen no tiene" : "imágenes no tienen"} texto alternativo (ayuda al SEO).`);
  if (meta === "") list.push("No tiene meta descripción: Google elegirá un texto de la página.");
  else if (countChars(meta) > MAX_LENGTHS.meta_description) list.push(`La meta descripción pasa de ${MAX_LENGTHS.meta_description} caracteres: Google la cortará.`);
  if (countChars(metaTitle) > MAX_LENGTHS.meta_title) list.push(`El meta título pasa de ${MAX_LENGTHS.meta_title} caracteres: Google lo cortará.`);
  if (!product.short_description?.trim()) list.push("No tiene descripción corta.");
  if (!product.long_description?.trim()) list.push("No tiene descripción larga.");
  if (/farmacia\s+x{3,}/i.test(texts)) list.push("Queda algún texto de «Farmacia XXXX».");

  return list;
}

export default function ProductPreview({ product }: { product: Product }) {
  const images = galleryImages(product);
  const issues = warnings(product);
  const title = product.meta_title?.trim() || product.name;
  const meta = product.meta_description?.trim() ?? "";

  return (
    <div className={styles.preview}>
      {issues.length === 0 ? (
        <Alert tone="success">Todo correcto: no hay nada que revisar.</Alert>
      ) : (
        <div className={styles.issues} role="status">
          <h2 className={styles.sectionTitle}>Para revisar</h2>
          <ul>
            {issues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        </div>
      )}

      <section aria-labelledby="google-title">
        <h2 id="google-title" className={styles.sectionTitle}>
          Así saldría en Google
        </h2>
        <div className={styles.googleBlock}>
          <div className={styles.google}>
            <p className={styles.googleUrl}>tutienda.es › {product.slug || "producto"}</p>
            <p className={styles.googleTitle}>{title}</p>
            <p className={styles.googleText}>{meta || <em>Sin meta descripción</em>}</p>
          </div>
          {meta && <CharCounter count={countChars(meta)} max={MAX_LENGTHS.meta_description} />}
        </div>
      </section>

      <section aria-labelledby="shop-title">
        <h2 id="shop-title" className={styles.sectionTitle}>
          Así se vería en la tienda
        </h2>
        <article className={styles.shop}>
          <div className={styles.top}>
            <ProductGallery images={images} />
            <div className={styles.info}>
              <p className={styles.brand}>{product.brand_name}</p>
              <h3 className={styles.name}>{product.name}</h3>
              <p className={styles.sku}>Ref. {product.sku}</p>
              <RichText html={product.short_description} empty="Sin descripción corta" />
            </div>
          </div>
          <div className={styles.description}>
            <h4 className={styles.descriptionTitle}>Descripción</h4>
            <RichText html={product.long_description} empty="Sin descripción larga" />
          </div>
        </article>
      </section>
    </div>
  );
}
