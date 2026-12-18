import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeader from "@/components/layout/PageHeader";
import { LinkButton } from "@/components/ui/Button";
import DataTable, { type Column } from "@/components/ui/DataTable";
import FlashMessage from "@/components/ui/FlashMessage";
import Pagination from "@/components/ui/Pagination";
import RowActions from "@/components/ui/RowActions";
import SearchForm from "@/components/ui/SearchForm";
import { getPage } from "@/lib/api";
import { getCurrentUser, requirePageAccess } from "@/lib/auth";
import { listHref, parsePage } from "@/lib/params";
import { RESOURCES, editHref } from "@/lib/resources";
import { parseSort, sortParams, type Sort } from "@/lib/sorting";
import type { Product } from "@/lib/types";
import { deleteProduct } from "./actions";

const { api, path } = RESOURCES.products;

export const metadata = { title: "Productos" };

/** Campos por los que se puede ordenar (deben coincidir con la API). */
const SORT_FIELDS = ["sku", "name", "brand"] as const;
const DEFAULT_SORT: Sort<(typeof SORT_FIELDS)[number]> = { field: "name", order: "asc" };

/** Enlace a la ficha de un producto (el SKU puede llevar caracteres especiales). */
const productHref = (sku: string) => editHref(path, sku);

export default async function ProductsPage({ searchParams }: PageProps<"/productos">) {
  const section = await requirePageAccess(path);
  const { page, ok, sku, sort: sortParam, order } = await searchParams;

  // Búsqueda por SKU: ir directamente a la ficha.
  if (typeof sku === "string" && sku.trim() !== "") {
    redirect(productHref(sku.trim().toUpperCase()));
  }

  const sort = parseSort(sortParam, order, SORT_FIELDS, DEFAULT_SORT);
  const [user, { items, meta }] = await Promise.all([
    getCurrentUser(),
    getPage<Product>(api, parsePage(page), undefined, { sort: sort.field, order: sort.order }),
  ]);
  const canDelete = user.role === "admin";

  const columns: Column<Product>[] = [
    { header: "SKU", sortField: "sku", cell: (p) => p.sku },
    { header: "Nombre", sortField: "name", cell: (p) => <Link href={productHref(p.sku)}>{p.name}</Link> },
    { header: "Marca", sortField: "brand", cell: (p) => p.brand_name },
    { header: "Imágenes", cell: (p) => p.images.length },
    {
      header: "Acciones",
      align: "right",
      cell: (p) => (
        <RowActions
          editHref={productHref(p.sku)}
          deleteAction={canDelete ? deleteProduct.bind(null, p.sku) : undefined}
          confirmMessage={`¿Eliminar el producto "${p.name}" (SKU ${p.sku})?`}
        />
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title={section.label}
        actions={<LinkButton href={`${path}/nuevo`}>Nuevo producto</LinkButton>}
      />
      <FlashMessage code={ok} />
      <SearchForm action={path} name="sku" label="Ir a un SKU" placeholder="p. ej. 201642" />
      <DataTable
        columns={columns}
        rows={items}
        rowKey={(p) => p.id}
        empty="Aún no hay productos."
        // Al cambiar el orden se vuelve a la página 1.
        sort={{ current: sort, href: (next) => listHref(path, sortParams(next, DEFAULT_SORT)) }}
      />
      <Pagination meta={meta} basePath={path} query={sortParams(sort, DEFAULT_SORT)} />
    </>
  );
}
