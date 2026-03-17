import { clearTestTable } from "./src/db/clearTestsTables";

beforeEach(async () => {
  await clearTestTable();
});
