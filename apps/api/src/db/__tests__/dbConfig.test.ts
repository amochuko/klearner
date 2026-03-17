import pg from "pg";
import { appConfig } from "../../common/utils/appConfig";

jest.mock("pg"); // Mock the 'postgres' module
// jest.spyOn(pg, 'Pool');
describe.only("Postgres connection config", () => {
  let originalEnv: NodeJS.ProcessEnv;

  beforeEach(() => {
    jest.clearAllMocks();
    originalEnv = { ...process.env };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("should use the correct dev environment settings for dev", async () => {
    // Set the environment to 'development'

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    process.env.NODE_ENV = "development";

    let dbClient: any;

    jest.isolateModules(() => {
      // Requiring the dbConfig here ensures we load the correct environment settings
      const mod = require("../dbConfig");
      dbClient = mod.dbClient;
    });

    await dbClient.getPool().connect();

    expect(pg.Pool).toHaveBeenCalledWith(
      expect.objectContaining({
        connectionString: expect.stringContaining("learning_app_dev"),
      }),
    );
  });

  it("should use the correct production environment settings for production", async () => {
    // Set the environment to 'production'

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    process.env.NODE_ENV = "production";

    let dbClient: any;

    jest.isolateModules(() => {
      // Requiring the dbConfig here ensures we load the correct environment settings
      const mod = require("../dbConfig");
      dbClient = mod.dbClient;
    });

    await dbClient.getPool().connect();
    expect(pg.Pool).toHaveBeenCalledWith(
      expect.objectContaining({
        connectionString: appConfig.PGDB_PRO_CONNECTION_STRING,
      }),
    );
  });
});
