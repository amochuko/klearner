import fs from "node:fs";
import path from "node:path";
import { dbClient } from "./dbConfig";
import { appConfig } from "../common/utils/appConfig";

const pool = dbClient.getPool();

async function ensureMigrationsTable() {
  await pool.query(
    `CREATE TABLE IF NOT EXISTS learning_app.migrations (
        id serial PRIMARY KEY,
        filename text UNIQUE,
        applied_at timestamptz DEFAULT now())`
  );
}

async function run(migrationsDirPath: string) {
  const migrationDir = path.join(__dirname, migrationsDirPath);
  const files = fs
    .readdirSync(migrationDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  await ensureMigrationsTable();

  for (const file of files) {
    const already = await pool.query(
      `SELECT 1 FROM learning_app.migrations 
            WHERE filename = $1`,
      [file]
    );

    if (already.rowCount! > 0) {
      console.log(`Skipping already applied migration: ${file}`);
      continue;
    }

    const sql = fs.readFileSync(path.join(migrationDir, file), "utf-8");
    console.log(`Applying migration: ${file}`);

    try {
      await pool.query("BEGIN");
      await pool.query(sql);
      await pool.query(
        `INSERT INTO learning_app.migrations (filename) VALUES ($1)`,
        [file]
      );
      await pool.query("COMMIT");
    } catch (err) {
      await pool.query("ROLLBACK");
      console.error(`Failed migration ${file}:`, err);
      process.exit(1);
    }
  }

  console.log("Migration complete.");
  await pool.end();
}

run(appConfig.migrationPath).catch((err) => {
  console.log("Migration error:", err);
  process.exit(1);
});
