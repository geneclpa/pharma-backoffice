"use client";
/**
 * Enlace del menú que se resalta cuando estás en esa sección.
 * Necesita el navegador ("use client") para saber la ruta actual.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type Props = {
  href: string;
  className: string;
  activeClassName: string;
  children: ReactNode;
};

export default function NavLink({ href, className, activeClassName, children }: Props) {
  const pathname = usePathname();
  // "/" solo está activo en el inicio; el resto también en sus subpáginas.
  const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={isActive ? `${className} ${activeClassName}` : className}
      aria-current={isActive ? "page" : undefined}
    >
      {children}
    </Link>
  );
}
