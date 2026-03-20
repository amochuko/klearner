import { useGraphQLModules } from "@envelop/graphql-modules";
import { useCSRFPrevention } from "@graphql-yoga/plugin-csrf-prevention";
import {
  createInlineSigningKeyProvider,
  extractFromHeader,
  useJWT,
} from "@graphql-yoga/plugin-jwt";
import { useResponseCache } from "@graphql-yoga/plugin-response-cache";
import express from "express";
import {
  createLogger,
  createYoga,
  useExecutionCancellation,
  useExtendContext,
  useReadinessCheck,
} from "graphql-yoga";
import helmet from "helmet";
import { appConfig } from "./common/utils/appConfig";
import { createContext } from "./gql-context/custom-context";
import { graphModuleAapp } from "./modules/app";
const logger = createLogger("debug");

const yoga = createYoga({
  // renderGraphiQL,
  graphiql: (requset, { req }: any) => {
    // req.headers.get("graphiql-enabled")
    // Lock for only 'admin' - access something attached to the request object
    // e.g. a user object added by an auth middleware.
    if (req.user?.role === "admin" || process.env.NODE_ENV !== "production") {
      return true;
    }
    return false;
  },
  plugins: [
    useExecutionCancellation(),
    useGraphQLModules(graphModuleAapp),
    useReadinessCheck({
      endpoint: "/ready",
      check: async () => {
        try {
          // await checkDatabaseService(); // check with connection
          return true;
        } catch (err) {
          console.error("useReadinessCheck:", err);

          return false;
        }
      },
    }),
    useExtendContext((ctx) => {
      console.log("jwt", ctx.jwt);
      return {
        ctx,
        // ...createContext(ctx),
      };
    }),
    useCSRFPrevention({
      requestHeaders: ["x-graphql-yoga-csrf"],
    }),
    useResponseCache({ session: () => null, ttl: 2_000 }),
    useJWT({
      singingKeyProviders: [
        createInlineSigningKeyProvider(appConfig.JWT_SECRET),
      ],
      tokenLookupLocations: [
        extractFromHeader({ name: "authorization", prefix: "Bearer" }),
      ],
      tokenVerification: {
        issuer: appConfig.JWT_ISSUE,
        audience: appConfig.JWT_AUDIENCE,
        algorithms: ["HS256", "RS256"],
      },
      extendContext: true,
      reject: {
        missingToken: false,
        invalidToken: false,
      },
    }),
  ],
  context: createContext,
  logging: logger,
  batching: true,
  cors: {
    origin: "http://localhost:3000",
    credentials: true,
    allowedHeaders: ["x-custom-header"],
    methods: ["POST"],
  },
  landingPage: false,
});

const yogaRouter = express.Router();

yogaRouter.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        "style-src": ["'self'", "unpkg.com"],
        "script-src": ["'self'", "unpkg.com", "'unsafe-inline'"],
        "img-src": ["'self'", "raw.githubusercontent.com"],
      },
    },
  }),
);

yogaRouter.use(yoga);

export { yoga, yogaRouter };
