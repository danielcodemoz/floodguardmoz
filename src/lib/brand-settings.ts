import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const APP_CONFIG_ID = "default";

let schemaReady: Promise<void> | null = null;

/** Creates AppConfig on older SQLite files (e.g. student kit built before branding). */
export async function ensureAppConfigTable(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "AppConfig" (
          "id" TEXT NOT NULL PRIMARY KEY,
          "brandPrimary" TEXT NOT NULL DEFAULT 'FloodGuard',
          "brandSecondary" TEXT NOT NULL DEFAULT 'Mozambique',
          "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
      `);
      await prisma.$executeRawUnsafe(`
        INSERT OR IGNORE INTO "AppConfig" ("id", "brandPrimary", "brandSecondary", "updatedAt")
        VALUES ('default', 'FloodGuard', 'Mozambique', CURRENT_TIMESTAMP);
      `);
    })();
  }
  try {
    await schemaReady;
  } catch (error) {
    schemaReady = null;
    throw error;
  }
}

export function brandSettingsErrorMessage(error: unknown): string {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2021") {
      return "Logo table missing. Run: npx prisma db push";
    }
  }
  if (error instanceof Error) {
    if (error.message.includes("appConfig")) {
      return "Restart the dev server after: npx prisma generate";
    }
    return error.message;
  }
  return "Failed to save brand settings";
}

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
  await ensureAppConfigTable();
  const row = await prisma.appConfig.findUnique({ where: { id: APP_CONFIG_ID } });
  if (!row) return { ...DEFAULT_BRAND };
  return {
    brandPrimary: row.brandPrimary,
    brandSecondary: row.brandSecondary,
  };
}

export async function updateBrandSettings(input: BrandSettings): Promise<BrandSettings> {
  await ensureAppConfigTable();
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
