/* eslint-disable @typescript-eslint/no-explicit-any */
import pg from "pg";
import { appConfig } from "../common/utils/appConfig";

let pool: pg.Pool | null = null;

const nodeEnv = process.env.NODE_ENV;

const testConnStr = appConfig.PGDB_TEST_CONNECTION_STRING;
const devConnStr = appConfig.PGDB_DEV_CONNECTION_STRING;
const prodConnStr = appConfig.PGDB_PRO_CONNECTION_STRING;

export let DATABASE_URL: string | undefined;

switch (nodeEnv) {
  case "test":
    DATABASE_URL = testConnStr;
    break;

  case "production":
    DATABASE_URL = prodConnStr;
    break;

  default:
    DATABASE_URL = devConnStr;
    break;
}

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL not set!");
}

export const dbClient = {
  getPool: () => {
    if (!pool) {
      pool = new pg.Pool({ connectionString: DATABASE_URL });
    }

    return pool;
  },
};

export async function closeDBClient() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

export async function initDB() {
  const pool = dbClient.getPool();
  const client = await pool.connect();

  try {
    console.log("DB connected...");

    const schemaExists = await client.query(`
    SELECT nspname FROM pg_catalog.pg_namespace
    WHERE nspname NOT LIKE 'pg_%' AND nspname != 'information_schema';
    `);

    const exists = schemaExists.rows.some(
      (row) => row.nspname === appConfig.dbSchemaName,
    );

    if (!exists) {
      // 👇 set the schema explicitly
      console.log("Creating schema: ", appConfig.dbSchemaName);
      await client.query(
        `CREATE SCHEMA IF NOT EXISTS ${appConfig.dbSchemaName}`,
      );
    }
  } catch (err) {
    console.log("Unexpected error on idle client: ", err);
    process.exit(-1);
  } finally {
    client.release();
  }
}

type SQLArgs = {
  text: string;
  params?: any[];
};
export async function sql<T extends pg.QueryResultRow = any>(args: SQLArgs) {
  // const client = await pool.connect();
  const pool = dbClient.getPool();
  const client = await pool.connect();

  try {
    const result = await pool.query<T>(args.text, args.params);
    return result;
  } catch (err) {
    console.error("❌ sql::DBQuery error:", err);

    if (err instanceof Error) {
      throw err;
    }

    throw new Error(err as any);
  } finally {
    client.release();
  }
}

// Transaction support
export async function sqlWithTransaction<T>(
  // eslint-disable-next-line no-unused-vars
  fn: (c: pg.PoolClient) => Promise<T>,
): Promise<T> {
  // const client = await pool!.connect();
  const pool = dbClient.getPool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");

    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
