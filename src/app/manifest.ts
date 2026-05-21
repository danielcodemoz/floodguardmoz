import type { MetadataRoute } from "next";
import { formatBrandTitle } from "@/lib/brand-display";
import { getBrandSettings } from "@/lib/brand-settings";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const brand = await getBrandSettings();
  const name = formatBrandTitle(brand);
  return {
    name,
    short_name: brand.brandPrimary.slice(0, 12),
    description: "AI-assisted humanitarian early warning cockpit for Mozambique.",
    start_url: "/",
    display: "standalone",
    background_color: "#020617",
    theme_color: "#0ea5e9",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "48x48",
        type: "image/x-icon",
      },
    ],
  };
}
