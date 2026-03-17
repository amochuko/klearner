import dotenv from "dotenv";
dotenv.config({ path: "./.env.test" });

import { appConfig } from "./src/common/utils/appConfig";
import { runDBMigration } from "./src/db/migrate";
import { initDB } from "./src/db/dbConfig";

export default async () => {
  await initDB();
  await runDBMigration(appConfig.migrationPath);
};
