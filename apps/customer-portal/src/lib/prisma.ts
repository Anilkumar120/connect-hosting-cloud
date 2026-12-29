import { Pool as NeonPool } from "@neondatabase/serverless";
import type { Pool as PgPool } from "pg";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "../prisma/contract.d.js";
import contractJson from "../prisma/contract.json" with { type: "json" };

// Keep the generated contract type attached to the client. Do not use
// ReturnType<typeof postgres> here: that erases the concrete contract type.
const contract = contractFromJson<Contract>(contractJson);

function createChcDatabase(url: string) {
  // The local development environment blocks outbound PostgreSQL TCP (5432).
  // NeonPool keeps the pg-compatible interface used by this ORM while sending
  // PostgreSQL traffic over Neon's secure WebSocket endpoint (HTTPS port 443).
  const pool = new NeonPool({ connectionString: url });
  return postgres({ contract, pg: pool as unknown as PgPool });
}

type ChcDatabase = ReturnType<typeof createChcDatabase>;
type ChcGlobal = typeof globalThis & { __chcDatabase?: ChcDatabase };
const chcGlobal = globalThis as ChcGlobal;

/**
 * Lazy initialization lets the public dashboard render before DATABASE_URL
 * is configured. Database-backed routes fail closed until a URL is present.
 */
export function getDb(): ChcDatabase {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error("DATABASE_URL is not configured.");
  }

  if (!chcGlobal.__chcDatabase) {
    chcGlobal.__chcDatabase = createChcDatabase(url);
  }

  return chcGlobal.__chcDatabase;
}
