import { useGraphQLModules } from "@envelop/graphql-modules";
import express from "express";
import {
  createLogger,
  createYoga,
  useExtendContext,
  useReadinessCheck,
} from "graphql-yoga";
import helmet from "helmet";
import { createContext } from "./context/custom-gql-context";
import { application } from "./modules/app";

const logger = createLogger("debug");

const yoga = createYoga({
  graphiql: (request, { req }: any) => {
    // Lock for only 'admin' - access something attached to the request object
    // e.g. a user object added by an auth middleware.
    if (req.user?.role === "admin" || process.env.NODE_ENV !== "production") {
      return true;
    }
    return false;
  },
  plugins: [
    useGraphQLModules(application),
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
      return {
        ctx,
        // ...createContext(ctx),
      };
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
  })
);

yogaRouter.use(yoga);

export { yoga, yogaRouter };
