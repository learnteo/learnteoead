// Configuração do Knex (CLI de migrations/seeds).
// Carrega variáveis do .env. Funciona igual em Postgres local e no Neon —
// o SSL é ligado automaticamente para hosts remotos.
require("dotenv").config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL não definida. Copie .env.example para .env.");
}

// Liga SSL apenas para conexões remotas (Neon/AWS). Postgres local não usa SSL.
const needsSsl = /neon\.tech|sslmode=require|amazonaws\.com/.test(connectionString);

/** @type {import('knex').Knex.Config} */
const config = {
  client: "pg",
  connection: needsSsl
    ? { connectionString, ssl: { rejectUnauthorized: false } }
    : connectionString,
  pool: { min: 0, max: 10 },
  migrations: {
    directory: "./migrations",
    tableName: "knex_migrations",
  },
  seeds: {
    directory: "./seeds",
  },
};

module.exports = config;
