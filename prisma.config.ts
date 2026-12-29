import "dotenv/config";
import { definePrismaConfig } from "prisma/config";
import {
  defineConfig,
  postgres18,
  postgresDriver,
  prisma7Schema,
} from "@prisma/orm-postgres/config";

/**
 * Runtime requests use DATABASE_URL (Neon pooled connection).
 * Prisma schema planning/migrations use DATABASE_URL_UNPOOLED (direct
 * connection), because migration tools need session-level database access.
 */
const migrationUrl =
  process.env["DATABASE_URL_UNPOOLED"] ?? process.env["DATABASE_URL"];

export default definePrismaConfig({
  orm: defineConfig({
    contract: prisma7Schema("database/schema/schema.prisma", {
      requiredCapabilities: [...postgres18, ...postgresDriver],
    }),
    output: "apps/customer-portal/src/prisma",
    db: {
      connection: migrationUrl,
    },
  }),
});
