import "dotenv/config";
import { defineConfig } from "prisma/config";

/** Prisma CLI config — seed lives here instead of deprecated `package.json#prisma`. */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
});
