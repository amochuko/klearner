import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  schema: "./src/modules/**/typedefs/*.schema.ts",
  generates: {
    "./src/modules/": {
      preset: "graphql-modules",
      presetConfig: {
        baseTypesPath: "../generated-types/graphql.ts",
        filename: "generated-types/modules-types.ts",
      },
      plugins: [
        {
          add: {
            content: "/* eslint-disable */",
          },
        },
        "typescript",
        "typescript-resolvers",
      ],
      config: {
        contextType: "../gql-context/custom-context#CustomGQLContext",
      },
    },
    "src/generated-types/zod-schemas.ts": {
      plugins: ["typescript-validation-schema"],
      config: {
        schema: "zodv4",
        importFrom: "./graphql", // Import generated types
        useTypeImport: true,
      },
    },
  },
  watch: true,
  overwrite: true,
};

export default config;
