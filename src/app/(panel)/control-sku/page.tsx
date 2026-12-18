import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import Alert from "@/components/ui/Alert";
import { LinkButton } from "@/components/ui/Button";
import DataTable, { type Column } from "@/components/ui/DataTable";
import FlashMessage from "@/components/ui/FlashMessage";
import Paginated from "@/components/ui/Paginated";
import ProgressBar from "@/components/ui/ProgressBar";
import SearchForm from "@/components/ui/SearchForm";
import StatCard, { StatGrid } from "@/components/ui/StatCard";
import Tabs from "@/components/ui/Tabs";
import { ApiError, api, getPage } from "@/lib/api";
import { getCurrentUser, requirePageAccess } from "@/lib/auth";
import { resourceUrl } from "@/lib/crud";
import { formatDateTime, formatNumber } from "@/lib/format";
import { readPageSize } from "@/lib/page-size";
import { listHref, parseId, parsePage, perPageParam } from "@/lib/params";
import { RESOURCES, editHref } from "@/lib/resources";
import { SKU_RANGE, SKU_STATUSES, SKU_STATUS_INFO, parseSkuStatus } from "@/lib/sku";
import type { SkuRecord, SkuStatus, SkuSummary } from "@/lib/types";
import SkuDetail from "./SkuDetail";
import styles from "./control-sku.module.css";

const { api: apiPath, path } = RESOURCES.skuControl;
const products = RESOURCES.products.path;

/** SKU por página por defecto en los listados (se puede cambiar abajo). */
const PER_PAGE = 50;

export const metadata = { title: "Control de SKU" };

/** Consulta un SKU; si no es válido o no existe, devuelve el motivo. */
async function lookupSku(sku: string): Promise<{ record?: SkuRecord; error?: string }> {
  try {
    return { record: (await api.get<SkuRecord>(resourceUrl(apiPath, sku))).data };
  } catch (error) {
    if (error instanceof ApiError && (error.status === 400 || error.status === 404)) {
      return { error: error.message };
    }
    throw error;
  }
}

/** Columnas del listado según la pestaña. */
function columnsFor(status: SkuStatus, skuHref: (sku: number) => string): Column<SkuRecord>[] {
  const sku: Column<SkuRecord> = {
    header: "SKU",
    cell: (r) => <Link href={skuHref(r.sku)}>{r.sku}</Link>,
  };

  if (status === "uploaded") {
    return [
      sku,
      {
        header: "Producto",
        cell: (r) => <Link href={editHref(products, r.sku)}>{r.product_name ?? "Ver producto"}</Link>,
      },
      { header: "Subido el", cell: (r) => formatDateTime(r.uploaded_at) },
    ];
  }
  if (status === "discarded") {
    return [
      sku,
      { header: "Motivo", cell: (r) => r.notes ?? "—" },
      { header: "Descartado el", cell: (r) => formatDateTime(r.updated_at) },
    ];
  }
  return [
    sku,
    {
      header: "Acciones",
      align: "right",
      cell: (r) => (
        <LinkButton href={listHref(`${products}/nuevo`, { sku: r.sku })} variant="secondary" small>
          Crear producto
        </LinkButton>
      ),
    },
  ];
}

export default async function SkuControlPage({ searchParams }: PageProps<"/control-sku">) {
  const section = await requirePageAccess(path);
  const params = await searchParams;
  const status = parseSkuStatus(params.status);
  const from = parseId(params.from) ?? undefined;
  const page = parsePage(params.page);
  const { perPage, defaultSize } = await readPageSize(params.per_page, PER_PAGE);
  const sku = typeof params.sku === "string" ? params.sku.trim() : "";

  const [user, summary, { items, meta }, lookup] = await Promise.all([
    getCurrentUser(),
    api.get<SkuSummary>(`${apiPath}/summary`).then((result) => result.data),
    getPage<SkuRecord>(`${apiPath}/status/${status}`, page, perPage, { from }),
    sku ? lookupSku(sku) : null,
  ]);

  // Parámetros del listado que se conservan al navegar ("pending" es la pestaña por defecto).
  const listParams = {
    status: status === "pending" ? undefined : status,
    from: from ? String(from) : undefined,
    per_page: perPageParam(perPage, defaultSize),
  };
  const skuHref = (value: number) => listHref(path, { ...listParams, page, sku: value });

  return (
    <>
      <PageHeader
        title={section.label}
        description={`Seguimiento de los SKU del ${formatNumber(SKU_RANGE.min)} al ${formatNumber(SKU_RANGE.max)}.`}
      />
      <FlashMessage code={params.ok} />

      <StatGrid>
        <StatCard label="Total en el rango" value={formatNumber(summary.total)} />
        <StatCard
          label="Subidos"
          value={formatNumber(summary.uploaded)}
          detail={`${formatNumber(summary.progress, 2)} % del total`}
        />
        <StatCard label="Pendientes" value={formatNumber(summary.pending)} />
        <StatCard label="Descartados" value={formatNumber(summary.discarded)} />
      </StatGrid>
      <div className={styles.progress}>
        <ProgressBar value={summary.progress} label="Porcentaje de SKU subidos" />
        <p className={styles.progressText}>
          <strong>{formatNumber(summary.progress, 2)} %</strong> subido · quedan{" "}
          {formatNumber(summary.pending)} pendientes
        </p>
      </div>

      <SearchForm
        action={path}
        name="sku"
        label="Consultar un SKU"
        placeholder={`p. ej. ${SKU_RANGE.min}`}
        inputMode="numeric"
        defaultValue={sku}
        hidden={listParams}
        buttonLabel="Consultar"
        clearHref={sku ? listHref(path, { ...listParams, page }) : undefined}
      />
      {lookup?.record && <SkuDetail record={lookup.record} isAdmin={user.role === "admin"} />}
      {lookup?.error && (
        <div className={styles.lookupError}>
          <Alert>{lookup.error}</Alert>
        </div>
      )}

      <Tabs
        label="Estado de los SKU"
        tabs={SKU_STATUSES.map((value) => ({
          label: SKU_STATUS_INFO[value].plural,
          href: listHref(path, { status: value === "pending" ? undefined : value, per_page: listParams.per_page }),
          count: formatNumber(summary[value]),
          active: value === status,
        }))}
      />
      <SearchForm
        action={path}
        name="from"
        label="Desde el SKU"
        placeholder={String(SKU_RANGE.min)}
        inputMode="numeric"
        defaultValue={from ? String(from) : ""}
        hidden={{ status: listParams.status, per_page: listParams.per_page }}
        buttonLabel="Filtrar"
        clearHref={from ? listHref(path, { status: listParams.status, per_page: listParams.per_page }) : undefined}
      />
      <Paginated meta={meta} basePath={path} query={listParams} defaultSize={defaultSize}>
        <DataTable
          columns={columnsFor(status, skuHref)}
          rows={items}
          rowKey={(r) => r.sku}
          empty={`No hay SKU ${SKU_STATUS_INFO[status].plural.toLowerCase()}${from ? ` desde el ${from}` : ""}.`}
        />
      </Paginated>
    </>
  );
}
