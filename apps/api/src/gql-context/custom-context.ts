import { YogaInitialContext } from "graphql-yoga";
import jwt from "jsonwebtoken";
import { Pool } from "pg";
import { appConfig } from "../common/utils/appConfig";
import { rateLimiterToken } from "../common/utils/rateLimiterToken";
import { dbClient } from "../db/dbConfig";

export interface CustomGQLContext extends GraphQLModules.ModuleContext {
  foo: string | null;
  db: Pool;
  request: Request;
  currentUser: { id: string; email: string } | null;
  customData: string;
}

export async function createContext(
  ctx: YogaInitialContext
): Promise<Partial<CustomGQLContext>> {
  const ip = ctx.request.headers.get("x-forwarded-for") || "unknown";
  const allowed = rateLimiterToken(ip);

  if (!allowed) {
    throw new Error("Rate limit exceeded!");
  }

  let currentUser = null;
  
  // Extract JWT
  const auth = ctx.request.headers.get("authorization") || "";
  if (auth.startsWith("Bearer ")) {
    const token = auth.slice(7);

    try {
      const decoded = jwt.verify(token, appConfig.JWT_SECRET) as any;
      console.log({ decoded });
      currentUser = { id: decoded.id, email: decoded.email };
    } catch (err) {
      // invalid token - currentUse stays null
      console.log('createContext::Error', err);
    }
  }

  return {
    db: dbClient.getPool(),
    foo: ctx.request.headers.get("x-foo") ?? null,
    currentUser,
    request: ctx.request,
  };
}
