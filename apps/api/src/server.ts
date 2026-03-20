import "reflect-metadata";

import http from "node:http";
import { debug } from "node:util";
import app from "./app";
import { appConfig } from "./common/utils/appConfig";
import { yoga } from "./yoga";


const server = http.createServer(app);

server.listen(appConfig.PORT, () => {
  console.info(
    `GraphQL server is running on http://localhost:${appConfig.PORT}/graphql`
  );
});

server.once("close", async () => {
  await yoga.dispose();
});

process.on("SIGTERM", () => {
  debug("SIGTERM signal received: closing HTTP server.");

  server.close(() => {
    debug("HTTP server closed");
  });
});
