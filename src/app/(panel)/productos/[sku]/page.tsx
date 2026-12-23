import PageHeader from "@/components/layout/PageHeader";
import { LinkButton } from "@/components/ui/Button";
import FlashMessage from "@/components/ui/FlashMessage";
import { getOne } from "@/lib/api";
import { isAdminUser, requirePageAccess } from "@/lib/auth";
import { resourceUrl } from "@/lib/crud";
import { parseSegment } from "@/lib/params";
import { RESOURCES, editHref } from "@/lib/resources";
import type { Product } from "@/lib/types";
import { saveProduct } from "../actions";
import { getBrandChoices } from "../brand-choices";
import ProductForm from "../ProductForm";
import RecordInfo from "@/components/ui/RecordInfo";
import { InheritedStatusNotice } from "@/components/ui/Status";

const { api, path } = RESOURCES.products;

export const metadata = { title: "Editar producto" };

export default async function EditProductPage({ params, searchParams }: PageProps<"/productos/[sku]">) {
  await requirePageAccess(path);
  const sku = parseSegment((await params).sku);
  const { ok } = await searchParams;

  // Todas las peticiones a la vez, para que la página cargue antes.
  const [product, { options: brands, manufacturers }, isAdmin] = await Promise.all([
    getOne<Product>(resourceUrl(api, sku)),
    getBrandChoices(),
    isAdminUser(),
  ]);

  return (
    <>
      <PageHeader
        title={product.name}
        description={`SKU ${product.sku} · ${product.brand_name} (${product.manufacturer_name})`}
        meta={<RecordInfo {...product} />}
        actions={
          <LinkButton href={`${editHref(path, product.sku)}/vista-previa`} variant="secondary">
            Vista previa
          </LinkButton>
        }
      />
      <FlashMessage code={ok} />
      <InheritedStatusNotice record={product} subject="este producto" />
      <ProductForm
        // Tras "Guardar y seguir editando" el formulario se vuelve a crear con
        // los datos guardados (si no, una imagen recién añadida seguiría como
        // "nueva" y se descargaría otra vez al guardar de nuevo).
        key={`${product.updated_at}|${product.images.map((image) => image.id).join(",")}`}
        action={saveProduct.bind(null, product.sku)}
        brands={brands}
        brandManufacturers={manufacturers}
        product={product}
        canChangeStatus={isAdmin}
      />
    </>
  );
}
