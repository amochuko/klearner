import { appConfig } from "../common/utils/appConfig";
import { sql } from "./dbConfig";

/**
 * This ensures tests don’t leak data between each other.
 * Dynamically truncates all tables in the `learning_app` schema.
 * This is helpful in automatically adapting to when new test tables
 * are added without updating this function.
 */
export async function clearTestTable() {
  const result = await sql({
    text: `
    SELECT tablename FROM pg_tables
    WHERE schemaname = '${appConfig.dbSchemaName}' AND tablename NOT IN ('migrations');`,
  });

  const tables = result.rows.map(
    (row) => `${appConfig.dbSchemaName}.${row.tablename}`,
  );

  if (tables.length === 0) {
    console.warn("No tables found to truncate.");
    return;
  }

  await sql({
    text: `TRUNCATE TABLE ${tables.join(", ")} RESTART IDENTITY CASCADE;`,
  });

  console.log(`⚠️ Truncated ${tables.length} tables...`);
}
