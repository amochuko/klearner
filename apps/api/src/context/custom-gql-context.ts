import { YogaInitialContext } from "graphql-yoga";
import { Pool } from "pg";
import { dbClient } from "../common/db/dbConfig";
// import ProductDAO from "../modules/product/product.dao";
// import { ProductService } from "../modules/product/product.service";

export interface CustomGQLContext extends GraphQLModules.ModuleContext {
  foo: string | null;
  db: Pool;
  // productService: ProductService;
}

export async function createContext(
  ctx: YogaInitialContext
): Promise<Partial<CustomGQLContext>> {
  return {
    db: dbClient.getPool(),
    foo: ctx.request.headers.get("x-foo") ?? null,
    // productService: new ProductService(new ProductDAO()),
  };
}
