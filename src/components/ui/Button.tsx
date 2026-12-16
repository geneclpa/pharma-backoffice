import type { ButtonHTMLAttributes } from "react";
import styles from "./Button.module.css";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger";
  /** Ocupa todo el ancho disponible. */
  block?: boolean;
};

/** Botón común de todo el panel. */
export default function Button({
  variant = "primary",
  block = false,
  type = "button",
  className,
  ...props
}: Props) {
  const classes = [styles.button, styles[variant], block && styles.block, className]
    .filter(Boolean)
    .join(" ");

  return <button type={type} className={classes} {...props} />;
}
