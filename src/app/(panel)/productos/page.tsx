import Link from "next/link";
import { redirect } from "next/navigation";
import PageHeader from "@/components/layout/PageHeader";
import { LinkButton } from "@/components/ui/Button";
import DataTable, { type Column } from "@/components/ui/DataTable";
import FlashMessage from "@/components/ui/FlashMessage";
import Paginated from "@/components/ui/Paginated";
import RowActions from "@/components/ui/RowActions";
import SearchForm from "@/components/ui/SearchForm";
import { getPage } from "@/lib/api";
import { getCurrentUser, requirePageAccess } from "@/lib/auth";
import { getSelectOptions } from "@/lib/options";
import { readPageSize } from "@/lib/page-size";
import { listHref, parseId, parsePage, parseSearch, perPageParam } from "@/lib/params";
import { RESOURCES, editHref } from "@/lib/resources";
import { parseSort, sortParams, type Sort } from "@/lib/sorting";
import type { Product } from "@/lib/types";
import { deleteProduct } from "./actions";
import { createdColumn } from "@/components/ui/RecordInfo";
import { statusColumn } from "@/components/ui/Status";
import { parseStatus, statusFilter, statusWord } from "@/lib/status";

const { api, path } = RESOURCES.products;

export const metadata = { title: "Productos" };

/** Campos por los que se puede ordenar (deben coincidir con la API). */
const SORT_FIELDS = ["sku", "name", "brand", "manufacturer"] as const;
const DEFAULT_SORT: Sort<(typeof SORT_FIELDS)[number]> = { field: "sku", order: "asc" };

/** Enlace a la ficha de un producto (el SKU puede llevar caracteres especiales). */
const productHref = (sku: string) => editHref(path, sku);

export default async function ProductsPage({ searchParams }: PageProps<"/productos">) {
  const section = await requirePageAccess(path);
  const { page, ok, sku, q: qParam, brand_id: brandParam, active, sort: sortParam, order, per_page } = await searchParams;

  // Enlaces antiguos "?sku=…": se muestran como una búsqueda en el listado.
  if (typeof sku === "string" && sku.trim() !== "") {
    redirect(listHref(path, { q: parseSearch(sku) }));
  }

  const q = parseSearch(qParam);
  const brandId = parseId(brandParam) ?? undefined;
  const status = parseStatus(active);
  const { perPage, defaultSize } = await readPageSize(per_page);
  const sort = parseSort(sortParam, order, SORT_FIELDS, DEFAULT_SORT);
  const [user, brands, { items, meta }] = await Promise.all([
    getCurrentUser(),
    getSelectOptions(RESOURCES.brands.api),
    getPage<Product>(api, parsePage(page), perPage, {
      sort: sort.field,
      order: sort.order,
      q,
      brand_id: brandId,
      active: status,
    }),
  ]);
  const brandName = brands.find((b) => b.value === brandId)?.label;
  const canDelete = user.role === "admin";

  // Parámetros que se conservan al ordenar y al cambiar de página.
  const filters = {
    q: q || undefined,
    brand_id: brandId ? String(brandId) : undefined,
    active: status,
    per_page: perPageParam(perPage, defaultSize),
  };
  const listQuery = (s: Sort) => ({ ...sortParams(s, DEFAULT_SORT), ...filters });
  const filtered = Boolean(q || brandId || status);

  // Mensaje cuando no hay resultados, según los filtros usados.
  const emptyText = !filtered
    ? "Aún no hay productos."
    : `No hay productos${statusWord(status, "os")}${brandName ? ` de ${brandName}` : ""}${q ? ` que coincidan con «${q}»` : ""}.`;

  const columns: Column<Product>[] = [
    { header: "SKU", sortField: "sku", cell: (p) => p.sku },
    { header: "Nombre", sortField: "name", cell: (p) => <Link href={productHref(p.sku)}>{p.name}</Link> },
    { header: "Marca", sortField: "brand", cell: (p) => p.brand_name },
    { header: "Fabricante", sortField: "manufacturer", cell: (p) => p.manufacturer_name },
    { header: "Imágenes", cell: (p) => p.images.length },
    statusColumn<Product>("os"),
    createdColumn<Product>(),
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
        placeholder="Nombre, SKU o slug, p. ej. klorane avena"
        defaultValue={q}
        // Al buscar se mantienen el orden y el tamaño de página.
        hidden={{ ...sortParams(sort, DEFAULT_SORT), per_page: perPageParam(perPage, defaultSize) }}
        // Se puede filtrar solo por marca o estado, sin escribir nada.
        required={false}
        filters={[
          {
            name: "brand_id",
            label: "Marca",
            options: brands,
            allLabel: "Todas las marcas",
            defaultValue: brandId ? String(brandId) : "",
          },
          statusFilter(status, "os"),
        ]}
        clearHref={filtered ? listHref(path, { ...sortParams(sort, DEFAULT_SORT), per_page: perPageParam(perPage, defaultSize) }) : undefined}
      />
      <Paginated meta={meta} basePath={path} query={listQuery(sort)} defaultSize={defaultSize}>
        <DataTable
          columns={columns}
          rows={items}
          rowKey={(p) => p.id}
          empty={emptyText}
          // Al cambiar el orden se vuelve a la página 1.
          sort={{ current: sort, href: (next) => listHref(path, listQuery(next)) }}
        />
      </Paginated>
    </>
  );
}
