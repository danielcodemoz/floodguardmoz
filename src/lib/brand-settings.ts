import { prisma } from "@/lib/prisma";

export const APP_CONFIG_ID = "default";

export const DEFAULT_BRAND = {
  brandPrimary: "FloodGuard",
  brandSecondary: "Mozambique",
} as const;

export type BrandSettings = {
  brandPrimary: string;
  brandSecondary: string;
};

export function normalizeBrandInput(
  primary: unknown,
  secondary: unknown,
): BrandSettings | null {
  const brandPrimary = String(primary ?? "").trim().slice(0, 48);
  const brandSecondary = String(secondary ?? "").trim().slice(0, 48);
  if (!brandPrimary || !brandSecondary) return null;
  return { brandPrimary, brandSecondary };
}

export async function getBrandSettings(): Promise<BrandSettings> {
  const row = await prisma.appConfig.findUnique({ where: { id: APP_CONFIG_ID } });
  if (!row) return { ...DEFAULT_BRAND };
  return {
    brandPrimary: row.brandPrimary,
    brandSecondary: row.brandSecondary,
  };
}

export async function updateBrandSettings(input: BrandSettings): Promise<BrandSettings> {
  const row = await prisma.appConfig.upsert({
    where: { id: APP_CONFIG_ID },
    create: { id: APP_CONFIG_ID, ...input },
    update: input,
  });
  return {
    brandPrimary: row.brandPrimary,
    brandSecondary: row.brandSecondary,
  };
}
