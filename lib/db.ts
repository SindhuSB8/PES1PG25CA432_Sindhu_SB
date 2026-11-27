import { Pool } from "pg";

// Reuse one pool across hot reloads (dev) and warm invocations (Vercel).
const globalForPg = globalThis as unknown as { pgPool?: Pool };

function createPool() {
  const connectionString = process.env.DATABASE_URL;

  if (connectionString) {
    // Hosted databases (Neon, Supabase, Vercel Postgres...) require SSL.
    return new Pool({
      connectionString,
      ssl: connectionString.includes("localhost")
        ? undefined
        : { rejectUnauthorized: false },
      max: 5,
    });
  }

  // Fallback for local development using separate variables
  return new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });
}

const pool = globalForPg.pgPool ?? createPool();

if (!process.env.DATABASE_URL && !process.env.DB_PASSWORD) {
  throw new Error(
    "No database config found: set DATABASE_URL in .env.local and restart `npm run dev`."
  );
}

if (process.env.NODE_ENV !== "production") {
  globalForPg.pgPool = pool;
}

export default pool;
