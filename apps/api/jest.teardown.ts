import { closeDBClient } from "./src/db/dbConfig";

export default async () => {
  console.log("🧹 Global teardown: closing dbClient pool...");
  await closeDBClient();
  
  console.log("✅ dbClient pool closed");
};
