import { getBannersAction } from "@/actions/site.actions";
import { PlatformBannersChunks } from "./platform-banners.chunks";

export async function PlatformBanners() {
  const banners = await getBannersAction();

  if (!banners || banners.length === 0) return null;

  return <PlatformBannersChunks banners={banners} />;
}
