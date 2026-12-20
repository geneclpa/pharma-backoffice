import PageHeader from "@/components/layout/PageHeader";
import { requirePageAccess } from "@/lib/auth";
import { RESOURCES } from "@/lib/resources";
import NewShop from "../NewShop";

export const metadata = { title: "Nueva tienda" };

export default async function NewShopPage() {
  await requirePageAccess(RESOURCES.shops.path);

  return (
    <>
      <PageHeader title="Nueva tienda" description="Al crearla se genera la clave con la que leerá el catálogo." />
      <NewShop />
    </>
  );
}
