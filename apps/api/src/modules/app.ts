import "dotenv/config";
import { createApplication } from "graphql-modules";
import { Pool } from "pg";

import { WordModule } from "./word/wordModule";
const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

export const pgPool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export const application = createApplication({
  modules: [WordModule],
  providers: [],
});
