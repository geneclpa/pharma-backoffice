import PageHeader from "@/components/layout/PageHeader";
import FlashMessage from "@/components/ui/FlashMessage";
import { getOne } from "@/lib/api";
import { requirePageAccess } from "@/lib/auth";
import { resourceUrl } from "@/lib/crud";
import { getSelectOptions } from "@/lib/options";
import { parseSegment } from "@/lib/params";
import { RESOURCES } from "@/lib/resources";
import type { Product } from "@/lib/types";
import { saveProduct } from "../actions";
import ProductForm from "../ProductForm";

const { api, path } = RESOURCES.products;

export const metadata = { title: "Editar producto" };

export default async function EditProductPage({ params, searchParams }: PageProps<"/productos/[sku]">) {
  await requirePageAccess(path);
  const sku = parseSegment((await params).sku);
  const { ok } = await searchParams;

  // Las dos peticiones a la vez, para que la página cargue antes.
  const [product, brands] = await Promise.all([
    getOne<Product>(resourceUrl(api, sku)),
    getSelectOptions(RESOURCES.brands.api),
  ]);

  return (
    <>
      <PageHeader
        title={product.name}
        description={`SKU ${product.sku} · ${product.brand_name} (${product.manufacturer_name})`}
      />
      <FlashMessage code={ok} />
      <ProductForm
        // Tras "Guardar y seguir editando" el formulario se vuelve a crear con
        // los datos guardados (si no, una imagen recién añadida seguiría como
        // "nueva" y se descargaría otra vez al guardar de nuevo).
        key={`${product.updated_at}|${product.images.map((image) => image.id).join(",")}`}
        action={saveProduct.bind(null, product.sku)}
        brands={brands}
        product={product}
      />
    </>
  );
}
