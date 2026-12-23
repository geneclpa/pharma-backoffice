/**
 * Muestra un texto en HTML con su formato (títulos, negritas, listas, tablas…).
 * Lo usan la vista previa del editor de descripciones y la del producto,
 * para que el texto se vea igual en los dos sitios.
 */

import styles from "./RichText.module.css";

type Props = {
  html: string | null | undefined;
  /** Lo que se muestra si no hay texto. */
  empty?: string;
  /** Caja alrededor (bordes, márgenes…), la decide quien lo usa. */
  className?: string;
};

export default function RichText({ html, empty = "Sin contenido", className }: Props) {
  const content = html?.trim() ? html : `<p><em>${empty}</em></p>`;
  return (
    <div
      className={className ? `${styles.text} ${className}` : styles.text}
      // El HTML viene de la API, que lo limpia al guardar.
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}
