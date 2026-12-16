import ComingSoon from "@/components/layout/ComingSoon";
import PageHeader from "@/components/layout/PageHeader";
import { requirePageAccess } from "@/lib/auth";

export const metadata = { title: "Productos" };

export default async function Page() {
  const section = await requirePageAccess("/productos");

  return (
    <>
      <PageHeader title={section.label} />
      <ComingSoon step={4} />
    </>
  );
}
