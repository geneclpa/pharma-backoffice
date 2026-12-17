import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";
import styles from "./Button.module.css";

type Variant = "primary" | "secondary" | "danger";

type StyleProps = {
  variant?: Variant;
  /** Ocupa todo el ancho disponible. */
  block?: boolean;
  /** Versión compacta, p. ej. dentro de una tabla. */
  small?: boolean;
};

/** Clases CSS de un botón; compartidas por Button y LinkButton. */
function buttonClassName({ variant = "primary", block, small }: StyleProps, extra?: string) {
  return [styles.button, styles[variant], block && styles.block, small && styles.small, extra]
    .filter(Boolean)
    .join(" ");
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & StyleProps;

/** Botón común de todo el panel. */
export default function Button({
  variant,
  block,
  small,
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClassName({ variant, block, small }, className)}
      {...props}
    />
  );
}

type LinkButtonProps = ComponentProps<typeof Link> & StyleProps;

/** Enlace con aspecto de botón (p. ej. "Nuevo fabricante"). */
export function LinkButton({ variant, block, small, className, ...props }: LinkButtonProps) {
  return <Link className={buttonClassName({ variant, block, small }, className)} {...props} />;
}
