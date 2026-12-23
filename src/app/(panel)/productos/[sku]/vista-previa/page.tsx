import PageHeader from "@/components/layout/PageHeader";
import { LinkButton } from "@/components/ui/Button";
import { getOne } from "@/lib/api";
import { requirePageAccess } from "@/lib/auth";
import { resourceUrl } from "@/lib/crud";
import { parseSegment } from "@/lib/params";
import { RESOURCES, editHref } from "@/lib/resources";
import type { Product } from "@/lib/types";
import ProductPreview from "../../ProductPreview";

const { api, path } = RESOURCES.products;

export const metadata = { title: "Vista previa del producto" };

export default async function ProductPreviewPage({ params }: PageProps<"/productos/[sku]/vista-previa">) {
  await requirePageAccess(path);
  const sku = parseSegment((await params).sku);
  const product = await getOne<Product>(resourceUrl(api, sku));

  return (
    <>
      <PageHeader
        title={`Vista previa: ${product.name}`}
        description={`SKU ${product.sku} · ${product.brand_name} (${product.manufacturer_name})`}
        actions={<LinkButton href={editHref(path, product.sku)}>Editar</LinkButton>}
      />
      <ProductPreview product={product} />
    </>
  );
}
