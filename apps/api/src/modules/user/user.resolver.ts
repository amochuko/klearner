import { createLogger } from "graphql-yoga";
import z from "zod";
import { UserModule } from "./generated-types/modules-types";
import { UserIdSchema } from "./user.validation";

const logger = createLogger("debug");

export const userResolver: UserModule.Resolvers = {
  Query: {
    user: async (_: any, __: any, ctx: any) => {
      logger.info("resolving user");

      // Use to handle request cancellation
      // await new Promise((resolvle, reject) => {
      //   const timeout = setTimeout(resolvle, 5000);

      //   ctx.request.signal.addEventListener("abort", () => {
      //     clearTimeout(timeout);
      //     reject(ctx.request.signal.reason);
      //   });
      // });

      logger.info("resolved user");

      return {};
    },
    users: async (_, args, ctx) => {},
    userByEmail: async (_, args, ctx) => {},
    userById: async (_, args, ctx) => {
      try {
        const validated = UserIdSchema.parse(args.id);
        // return ctx.injector.get()
      } catch (err) {
        if (err instanceof z.ZodError) {
          console.log(err.issues);
          /* [
      {
        expected: 'string',
        code: 'invalid_type',
        path: [ 'username' ],
        message: 'Invalid input: expected string'
      },
      {
        expected: 'number',
        code: 'invalid_type',
        path: [ 'xp' ],
        message: 'Invalid input: expected number'
      }
    ] */
        }
      }
    },
  },
  Mutation: {
    createUser: async () => {},
    updateUserById: async () => {},
    deleteUserById: async () => {},
  },
};
