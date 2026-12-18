import "server-only";
import { Pool, type PoolClient } from "pg";

const globals = globalThis as unknown as { gadgetGullyPool?: Pool };
function pool() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set. Copy .env.example to .env and fill it in.");
  return (globals.gadgetGullyPool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 5 }));
}

export type Runner = Pick<PoolClient, "query">;

export async function query<T>(sql: string, values: unknown[] = [], runner?: Runner): Promise<T[]> {
  return (await (runner ?? pool()).query(sql, values)).rows as T[];
}

/** Runs the work in one transaction. Any error undoes all of it. */
export async function transaction<T>(work: (tx: Runner) => Promise<T>): Promise<T> {
  const client = await pool().connect();
  try {
    await client.query("begin");
    const result = await work(client);
    await client.query("commit");
    return result;
  } catch (error) {
    await client.query("rollback").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
