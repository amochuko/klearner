import { testkit } from "graphql-modules";
import { graphModuleAapp } from "../app";
import { UserModule } from "../user/user.module";

describe("Testing the graphql-modules Application", () => {
  test("Replacing a module", () => {
    const app = testkit.mockApplication(graphModuleAapp).replaceModule(
      testkit.mockModule(UserModule, {
        providers: [],
      }),
    );

    expect(app.schema.getQueryType()).toBeDefined();
  });

  test("Overwritting App providers", () => {
    const app = testkit.mockApplication(graphModuleAapp).addProviders([]);

    expect(app.schema.getQueryType()).toBeDefined();
  });
});
