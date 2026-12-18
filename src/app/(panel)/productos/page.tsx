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
import { parsePage } from "@/lib/params";
import { RESOURCES } from "@/lib/resources";
import type { Product } from "@/lib/types";
import { deleteProduct } from "./actions";

const { api, path } = RESOURCES.products;

export const metadata = { title: "Productos" };

/** Enlace a la ficha de un producto (el SKU puede llevar caracteres especiales). */
const productHref = (sku: string) => `${path}/${encodeURIComponent(sku)}`;

export default async function ProductsPage({ searchParams }: PageProps<"/productos">) {
  const section = await requirePageAccess(path);
  const { page, ok, sku } = await searchParams;

  // Búsqueda por SKU: ir directamente a la ficha.
  if (typeof sku === "string" && sku.trim() !== "") {
    redirect(productHref(sku.trim().toUpperCase()));
  }

  const [user, { items, meta }] = await Promise.all([
    getCurrentUser(),
    getPage<Product>(api, parsePage(page)),
  ]);
  const canDelete = user.role === "admin";

  const columns: Column<Product>[] = [
    { header: "SKU", cell: (p) => p.sku },
    { header: "Nombre", cell: (p) => <Link href={productHref(p.sku)}>{p.name}</Link> },
    { header: "Marca", cell: (p) => p.brand_name },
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
      <DataTable columns={columns} rows={items} rowKey={(p) => p.id} empty="Aún no hay productos." />
      <Pagination meta={meta} basePath={path} />
    </>
  );
}
