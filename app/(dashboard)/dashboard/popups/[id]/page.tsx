import { EditPopupPage } from "@/layouts/dashboard/popups/popups.page";

export default async function PopupPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <EditPopupPage params={params} />;
}
