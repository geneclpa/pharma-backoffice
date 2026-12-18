import Link from "next/link";
import Badge from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { formatDateTime } from "@/lib/format";
import { listHref } from "@/lib/params";
import { RESOURCES, editHref } from "@/lib/resources";
import { SKU_STATUS_INFO } from "@/lib/sku";
import type { SkuRecord } from "@/lib/types";
import { discardSku, restoreSku } from "./actions";
import SkuActionForm from "./SkuActionForm";
import styles from "./control-sku.module.css";

const products = RESOURCES.products.path;

type Props = {
  record: SkuRecord;
  /** Solo admin puede descartar y recuperar. */
  isAdmin: boolean;
};

/** Ficha de un SKU: su estado y lo que se puede hacer con él. */
export default function SkuDetail({ record, isAdmin }: Props) {
  const { sku, status } = record;
  const info = SKU_STATUS_INFO[status];
  const productHref = editHref(products, sku);

  return (
    <section className={styles.detail} aria-label={`SKU ${sku}`}>
      <div className={styles.detailHeader}>
        <h2 className={styles.detailTitle}>SKU {sku}</h2>
        <Badge tone={info.tone}>{info.label}</Badge>
      </div>

      <dl className={styles.facts}>
        {status === "uploaded" && (
          <>
            <dt>Producto</dt>
            <dd>
              <Link href={productHref}>{record.product_name ?? "Ver producto"}</Link>
            </dd>
            <dt>Subido el</dt>
            <dd>{formatDateTime(record.uploaded_at)}</dd>
          </>
        )}
        {status === "discarded" && (
          <>
            <dt>Motivo</dt>
            <dd>{record.notes ?? "Sin motivo indicado."}</dd>
          </>
        )}
        <dt>Último cambio</dt>
        <dd>{formatDateTime(record.updated_at)}</dd>
      </dl>

      <div className={styles.detailActions}>
        {status === "pending" && (
          <>
            <LinkButton href={listHref(`${products}/nuevo`, { sku })}>Crear producto con este SKU</LinkButton>
            {isAdmin && (
              <SkuActionForm
                action={discardSku.bind(null, sku)}
                label="Descartar SKU"
                pendingLabel="Descartando…"
                variant="danger"
                withNotes
                confirmMessage={`¿Descartar el SKU ${sku}? Dejará de contar como pendiente.`}
              />
            )}
          </>
        )}
        {status === "uploaded" && <LinkButton href={productHref}>Ver producto</LinkButton>}
        {status === "discarded" &&
          (isAdmin ? (
            <SkuActionForm
              action={restoreSku.bind(null, sku)}
              label="Recuperar SKU"
              pendingLabel="Recuperando…"
              confirmMessage={`¿Recuperar el SKU ${sku}? Volverá a estar pendiente.`}
            />
          ) : (
            <p className={styles.note}>Solo un administrador puede recuperarlo.</p>
          ))}
      </div>
    </section>
  );
}
