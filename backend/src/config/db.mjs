let pool;

function readMs(name, fallback) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

if (process.env.DATABASE_URL) {
  const { Pool } = await import("pg");
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_SSL === "false" ? false : { rejectUnauthorized: false },
    // Fail fast when the database is unreachable instead of hanging until the host's gateway gives up.
    connectionTimeoutMillis: readMs("DATABASE_CONNECT_TIMEOUT_MS", 8000),
    query_timeout: readMs("DATABASE_QUERY_TIMEOUT_MS", 15000),
    idleTimeoutMillis: 30000
  });

  // An idle client losing its connection must not crash the server.
  pool.on("error", (error) => {
    console.error("PostgreSQL idle client error:", error.message);
  });
}

function hasDatabase() {
  return Boolean(pool);
}

export { hasDatabase, pool };
