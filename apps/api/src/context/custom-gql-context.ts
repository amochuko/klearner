import { YogaInitialContext } from "graphql-yoga";
import { Pool } from "pg";
import { dbClient } from "../db/dbConfig";

export interface CustomGQLContext extends GraphQLModules.ModuleContext {
  foo: string | null;
  db: Pool;
}

export async function createContext(
  ctx: YogaInitialContext
): Promise<Partial<CustomGQLContext>> {
  return {
    db: dbClient.getPool(),
    foo: ctx.request.headers.get("x-foo") ?? null,
  };
}
