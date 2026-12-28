import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export type BaseDatos = NodePgDatabase<typeof schema>;
export type TransaccionBD = Parameters<Parameters<BaseDatos["transaction"]>[0]>[0];

declare global {
  var __oxyPgPool: Pool | undefined;
}

function crearPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL no está configurada. Copia .env.example a .env.local y configura tu conexión PostgreSQL."
    );
  }

  const usaSslEnUrl = /sslmode=(require|verify-ca|verify-full)/i.test(connectionString);

  return new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    ssl:
      usaSslEnUrl || connectionString.includes("localhost")
        ? undefined
        : { rejectUnauthorized: true },
  });
}

export function obtenerDb(): BaseDatos {
  if (!globalThis.__oxyPgPool) {
    globalThis.__oxyPgPool = crearPool();
  }
  return drizzle(globalThis.__oxyPgPool, { schema });
}

export async function cerrarPoolDb(): Promise<void> {
  if (globalThis.__oxyPgPool) {
    await globalThis.__oxyPgPool.end();
    globalThis.__oxyPgPool = undefined;
  }
}

/**
 * Ejecutor centralizado de transacciones ACID (Dependency Inversion).
 * Garantiza atomicidad (COMMIT / ROLLBACK) en operaciones compuestas.
 */
export async function ejecutarTransaccionAcid<T>(
  operacion: (tx: TransaccionBD) => Promise<T>
): Promise<T> {
  const db = obtenerDb();
  return db.transaction(operacion);
}
