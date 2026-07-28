import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/laporan?*q=*", "/reports?*q=*"],
    },
    host: siteConfig.siteUrl.origin,
  };
}
