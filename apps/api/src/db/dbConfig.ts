/* eslint-disable @typescript-eslint/no-explicit-any */
import pg from "pg";
import { appConfig } from "../common/utils/appConfig";

let pool: pg.Pool;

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
} else {
  console.log({ nodeEnv, DATABASE_URL });
}

export const dbClient = {
  getPool: () => {
    if (!pool) {
      pool = new pg.Pool({ connectionString: DATABASE_URL });
    }

    return pool;
  },
};

dbClient.getPool().on("connect", async (client) => {
  // 👇 set the schema explicitly
  console.log("DB connected...");
  console.log("Creating schema: ", appConfig.dbSchemaName);

  await client.query(`CREATE SCHEMA IF NOT EXISTS ${appConfig.dbSchemaName}`);
});

dbClient.getPool().on("error", (err) => {
  console.log("Unexpected error on idle client: ", err);
  process.exit(-1);
});

type SQLArgs = {
  text: string;
  params?: any[];
};
export async function sql<T extends pg.QueryResultRow = any>(args: SQLArgs) {
  const client = await dbClient.getPool().connect();

  try {
    const result = await client.query<T>(args.text, args.params);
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
  const client = await dbClient.getPool().connect();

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
