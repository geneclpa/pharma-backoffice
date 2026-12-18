import Button from "./Button";
import styles from "./SearchForm.module.css";

type Props = {
  /** Página que recibe la búsqueda, p. ej. "/productos". */
  action: string;
  /** Nombre del parámetro en la URL, p. ej. "sku" → /productos?sku=… */
  name: string;
  label: string;
  placeholder?: string;
};

/** Buscador sencillo: envía lo escrito a la página indicada (?name=valor). */
export default function SearchForm({ action, name, label, placeholder }: Props) {
  return (
    <form action={action} method="get" className={styles.form} role="search">
      <label htmlFor={`search-${name}`} className={styles.label}>
        {label}
      </label>
      <input
        id={`search-${name}`}
        name={name}
        type="search"
        placeholder={placeholder}
        className={styles.input}
        required
      />
      <Button type="submit" variant="secondary">
        Buscar
      </Button>
    </form>
  );
}
