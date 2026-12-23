import type { MetadataRoute } from "next";
import { assets } from "@/lib/assets";
import { marketPath, siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...assets.map(({ id }) => marketPath(id))].map((path) => ({
    url: new URL(path, siteUrl).toString(),
  }));
}
