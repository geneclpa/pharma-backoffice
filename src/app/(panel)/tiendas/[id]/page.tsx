import { notFound } from "next/navigation";
import PageHeader from "@/components/layout/PageHeader";
import RecordInfo from "@/components/ui/RecordInfo";
import PageSection from "@/components/ui/PageSection";
import { getOne } from "@/lib/api";
import { requirePageAccess } from "@/lib/auth";
import { parseId } from "@/lib/params";
import { RESOURCES } from "@/lib/resources";
import type { Shop } from "@/lib/types";
import { updateShop } from "../actions";
import RenewKey from "../RenewKey";
import ShopForm from "../ShopForm";

const { api, path } = RESOURCES.shops;

export const metadata = { title: "Editar tienda" };

export default async function EditShopPage({ params }: PageProps<"/tiendas/[id]">) {
  await requirePageAccess(path);
  const id = parseId((await params).id);
  if (id === null) notFound();

  const shop = await getOne<Shop>(`${api}/${id}`);

  return (
    <>
      <PageHeader title={`Editar tienda: ${shop.name}`} meta={<RecordInfo {...shop} />} />

      <PageSection title="Datos">
        <ShopForm action={updateShop.bind(null, id)} shop={shop} />
      </PageSection>

      <PageSection title="Clave">
        <RenewKey id={id} hint={shop.key_hint} />
      </PageSection>
    </>
  );
}
