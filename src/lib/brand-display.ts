export const DEFAULT_BRAND = {
  brandPrimary: "FloodGuard",
  brandSecondary: "Mozambique",
} as const;

export type BrandSettings = {
  brandPrimary: string;
  brandSecondary: string;
};

export function formatBrandTitle(brand: BrandSettings): string {
  return `${brand.brandPrimary} ${brand.brandSecondary}`.trim();
}
