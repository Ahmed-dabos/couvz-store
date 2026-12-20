import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { CollectionForm } from "@/layouts/dashboard/collections/collection-form";

export default async function Page() {
  return (
    <>
      <DashboardHeader
        breadcrumbs={[
          { href: "/dashboard/collections", label: "Collections" },
          { label: "New" },
        ]}
      />
      <CollectionForm />
    </>
  );
}
