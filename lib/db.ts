import knex, { type Knex } from "knex";

// Singleton do Knex. Em serverless (Vercel/Neon) e em dev com hot-reload,
// evitamos abrir uma nova pool a cada invocação reaproveitando a instância
// global.
const globalForDb = globalThis as unknown as { __db?: Knex };

const connectionString = process.env.DATABASE_URL;

// SSL apenas para hosts remotos (Neon/AWS). Postgres local (Docker) não usa SSL.
const needsSsl =
  !!connectionString &&
  /neon\.tech|sslmode=require|amazonaws\.com/.test(connectionString);

export const db: Knex =
  globalForDb.__db ??
  knex({
    client: "pg",
    connection: needsSsl
      ? { connectionString, ssl: { rejectUnauthorized: false } }
      : connectionString,
    // min:0 é importante em serverless para não segurar conexões ociosas.
    pool: { min: 0, max: 5 },
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.__db = db;
}
