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
import { getSelectOptions } from "@/lib/options";
import { listHref, parseId, parsePage, parsePerPage, parseSearch, perPageParam } from "@/lib/params";
import { RESOURCES, editHref } from "@/lib/resources";
import { parseSort, sortParams, type Sort } from "@/lib/sorting";
import type { Product } from "@/lib/types";
import { deleteProduct } from "./actions";

const { api, path } = RESOURCES.products;

export const metadata = { title: "Productos" };

/** Campos por los que se puede ordenar (deben coincidir con la API). */
const SORT_FIELDS = ["sku", "name", "brand", "manufacturer"] as const;
const DEFAULT_SORT: Sort<(typeof SORT_FIELDS)[number]> = { field: "sku", order: "asc" };

/** Enlace a la ficha de un producto (el SKU puede llevar caracteres especiales). */
const productHref = (sku: string) => editHref(path, sku);

export default async function ProductsPage({ searchParams }: PageProps<"/productos">) {
  const section = await requirePageAccess(path);
  const { page, ok, sku, q: qParam, brand_id: brandParam, sort: sortParam, order, per_page } = await searchParams;

  // Enlaces antiguos "?sku=…": ir directamente a la ficha.
  if (typeof sku === "string" && sku.trim() !== "") {
    redirect(productHref(sku.trim().toUpperCase()));
  }

  const q = parseSearch(qParam);
  const brandId = parseId(brandParam) ?? undefined;
  const perPage = parsePerPage(per_page);
  const sort = parseSort(sortParam, order, SORT_FIELDS, DEFAULT_SORT);
  const [user, brands, { items, meta }] = await Promise.all([
    getCurrentUser(),
    getSelectOptions(RESOURCES.brands.api),
    getPage<Product>(api, parsePage(page), perPage, {
      sort: sort.field,
      order: sort.order,
      q,
      brand_id: brandId,
    }),
  ]);
  const brandName = brands.find((b) => b.value === brandId)?.label;
  const canDelete = user.role === "admin";

  // Si lo buscado es exactamente un SKU, se abre su ficha sin pasar por la lista.
  if (q && meta.total === 1 && items[0]?.sku.toUpperCase() === q.toUpperCase()) {
    redirect(productHref(items[0].sku));
  }

  // Parámetros que se conservan al ordenar y al cambiar de página.
  const filters = { q: q || undefined, brand_id: brandId ? String(brandId) : undefined, per_page: perPageParam(perPage) };
  const listQuery = (s: Sort) => ({ ...sortParams(s, DEFAULT_SORT), ...filters });
  const filtered = Boolean(q || brandId);

  // Mensaje cuando no hay resultados, según los filtros usados.
  const emptyText = !filtered
    ? "Aún no hay productos."
    : `No hay productos${brandName ? ` de ${brandName}` : ""}${q ? ` que coincidan con «${q}»` : ""}.`;

  const columns: Column<Product>[] = [
    { header: "SKU", sortField: "sku", cell: (p) => p.sku },
    { header: "Nombre", sortField: "name", cell: (p) => <Link href={productHref(p.sku)}>{p.name}</Link> },
    { header: "Marca", sortField: "brand", cell: (p) => p.brand_name },
    { header: "Fabricante", sortField: "manufacturer", cell: (p) => p.manufacturer_name },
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
        actions={
          <>
            <LinkButton href={`${path}/importar`} variant="secondary">
              Importar ficheros
            </LinkButton>
            <LinkButton href={`${path}/nuevo`}>Nuevo producto</LinkButton>
          </>
        }
      />
      <FlashMessage code={ok} />
      <SearchForm
        action={path}
        name="q"
        label="Buscar"
        placeholder="Nombre o SKU, p. ej. klorane avena"
        defaultValue={q}
        // Al buscar se mantienen el orden y el tamaño de página.
        hidden={{ ...sortParams(sort, DEFAULT_SORT), per_page: perPageParam(perPage) }}
        // Se puede filtrar solo por marca, sin escribir nada.
        required={false}
        filter={{
          name: "brand_id",
          label: "Marca",
          options: brands,
          allLabel: "Todas las marcas",
          defaultValue: brandId ? String(brandId) : "",
        }}
        clearHref={filtered ? listHref(path, { ...sortParams(sort, DEFAULT_SORT), per_page: perPageParam(perPage) }) : undefined}
      />
      <DataTable
        columns={columns}
        rows={items}
        rowKey={(p) => p.id}
        empty={emptyText}
        // Al cambiar el orden se vuelve a la página 1.
        sort={{ current: sort, href: (next) => listHref(path, listQuery(next)) }}
      />
      <Pagination meta={meta} basePath={path} query={listQuery(sort)} />
    </>
  );
}
