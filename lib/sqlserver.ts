import sql, { type config as SqlConfig, type ConnectionPool } from "mssql";

type RequiredEnvKey =
  | "DB_HOST"
  | "DB_PORT"
  | "DB_DATABASE"
  | "DB_USERNAME"
  | "DB_PASSWORD";

type GlobalSqlState = typeof globalThis & {
  __hhvSqlPoolPromise?: Promise<ConnectionPool>;
};

function getEnv(key: RequiredEnvKey) {
  const value = process.env[key];

  if (!value) {
    throw new Error(`Environment variable ${key} belum diset.`);
  }

  return value;
}

function getSqlServerConfig(): SqlConfig {
  const port = Number(getEnv("DB_PORT"));

  if (!Number.isInteger(port)) {
    throw new Error("DB_PORT harus berupa angka integer.");
  }

  return {
    server: getEnv("DB_HOST"),
    port,
    database: getEnv("DB_DATABASE"),
    user: getEnv("DB_USERNAME"),
    password: getEnv("DB_PASSWORD"),
    pool: {
      max: 10,
      min: 0,
      idleTimeoutMillis: 30_000,
    },
    options: {
      encrypt: false,
      trustServerCertificate: true,
      enableArithAbort: true,
    },
  };
}

export async function getSqlServerPool() {
  const globalState = globalThis as GlobalSqlState;

  if (!globalState.__hhvSqlPoolPromise) {
    const pool = new sql.ConnectionPool(getSqlServerConfig());
    globalState.__hhvSqlPoolPromise = pool.connect().catch((error) => {
      globalState.__hhvSqlPoolPromise = undefined;
      throw error;
    });
  }

  return globalState.__hhvSqlPoolPromise;
}

