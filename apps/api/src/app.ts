import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { appConfig } from "./common/utils/appConfig";

import { yoga, yogaRouter } from "./yoga";

const app = express();

app.disable("x-powered-by");

// middleware
app.use(cookieParser(appConfig.COOKIE_SECRET));
app.use(helmet()); // maintain default helmet config
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: "10mb" }));

if (app.get("env") === "test") {
  app.use(morgan("dev"));
}

app.use(
  compression({
    filter: (req, res) => {
      if (req.headers["x-no-compression"]) {
        return false;
      }
      return compression.filter(req, res);
    },
  }),
);

app.get("/", (req, res) => {
  res.json({ data: "Welcome to KLeaner api!" });
});

app.use(yoga.graphqlEndpoint, yogaRouter);

app.use((req, res) => {
  console.log("❌ Hit global 404 handler for:", req.path);
  // 404 response should remain at the very bottom of the stack
  res.status(404).json({ error: "Sorry can't find that!" });
});

export default app;
