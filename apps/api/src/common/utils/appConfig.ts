import "dotenv/config";
import path from "node:path";

export const appConfig = {
  // basic in-memory rate limiter (token-bucker) per IP
  RATE_LIMIT_TOKENS: 100, // token per window
  RATE_LIMIT_WINDOW_MS: 60 * 1000, // 1 minutes
  EMAIL_FROM: String(process.env.EMAIL_FROM),
  FRONTEND_URL: String(process.env.FRONTEND_URL),
  SMTP_PASS: String(process.env.SMTP_PASS),
  SMTP_HOST: String(process.env.SMTP_HOST),
  SMTP_PORT: String(process.env.SMTP_PORT),
  SMTP_USER: String(process.env.SMTP_USER),
  COOKIE_SECRET: String(process.env.COOKIE_SECRET),
  JWT_ISSUE: String(process.env.JWT_ISSUE),
  JWT_AUDIENCE: String(process.env.JWT_AUDIENCE),
  JWT_SECRET: String(process.env.JWT_SECRET),
  JWT_RESET_SECRET: String(process.env.JWT_RESET_SECRET),
  RESET_TOKEN_EXPIRY_SECONDS: String(process.env.RESET_TOKEN_EXPIRY_SECONDS),
  STRIPE_SECRET_KEY:
    process.env.NODE_ENV === "production"
      ? String(process.env.STRIPE_SECRET_KEY_PROD)
      : String(process.env.STRIPE_SECRET_KEY_DEV),
  STRIPE_PUBLISH_KEY_DEV: String(process.env.STRIPE_PUBLISH_KEY_DEV),
  MONGODB_URI: process.env.MONGODB_URI,
  // POSTGRESS
  PGHOST_LOCAL: process.env.PGHOST_LOCAL,
  PGUSER_LOCAL: process.env.PGUSER_LOCAL,
  PGDATABASE_LOCAL: process.env.PGDATABASE_LOCAL,
  PGPASSWORD_LOCAL: process.env.PGPASSWORD_LOCAL,
  PGPORT_LOCAL: Number(process.env.PGPORT_LOCAL),
  PGDB_PRO_CONNECTION_STRING: process.env.PGDB_PRO_CONNECTION_STRING,
  PGDB_DEV_CONNECTION_STRING: process.env.PGDB_DEV_CONNECTION_STRING,
  PGDB_TEST_CONNECTION_STRING: process.env.PGDB_TEST_CONNECTION_STRING,
  basePath: "/api",
  PORT: process.env.PORT || 4000,
  migrationPath: path.resolve("src", "/migrations"),
  dbSchemaName: process.env.DB_SCHEMA_NAME,
  JWT_SALT_ROUND: process.env.JWT_SALT_ROUND,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN,
  CSRF_TOKEN: String(process.env.CSRF_TOKEN),
};
