import { getPopupsAction } from "@/actions/site.actions";
import { PlatformPopupsChunks } from "./platform-popups.chunks";

export async function PlatformPopups() {
  const popups = await getPopupsAction();

  if (!popups || popups.length === 0) return null;

  return <PlatformPopupsChunks popups={popups} />;
}
