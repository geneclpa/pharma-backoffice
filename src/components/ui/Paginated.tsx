import type { ComponentProps, ReactNode } from "react";
import Pagination from "./Pagination";

type Props = Omit<ComponentProps<typeof Pagination>, "position"> & {
  /** La tabla del listado. */
  children: ReactNode;
};

/**
 * Listado paginado: contador de resultados y tamaño de página arriba,
 * la tabla en medio y la paginación completa abajo.
 * Así se ve cuántos resultados hay sin bajar hasta el final.
 */
export default function Paginated({ children, ...pagination }: Props) {
  return (
    <>
      <Pagination {...pagination} position="top" />
      {children}
      <Pagination {...pagination} />
    </>
  );
}
