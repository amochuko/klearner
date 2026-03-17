import { appConfig } from "../common/utils/appConfig";
import { runDBMigration } from "./migrate";

runDBMigration(appConfig.migrationPath)
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Migration error:", err);
    process.exit(1);
  });
