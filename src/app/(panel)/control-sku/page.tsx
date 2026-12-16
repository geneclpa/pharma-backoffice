import ComingSoon from "@/components/layout/ComingSoon";
import PageHeader from "@/components/layout/PageHeader";
import { requirePageAccess } from "@/lib/auth";

export const metadata = { title: "Control de SKU" };

export default async function Page() {
  const section = await requirePageAccess("/control-sku");

  return (
    <>
      <PageHeader title={section.label} />
      <ComingSoon step={5} />
    </>
  );
}
