import { createModule, gql } from "graphql-modules";

import { Pool } from "pg";
import {User} from '@repo/types';

export const UserModule = createModule({
  id: "user-module",
  dirname: __dirname,
  typeDefs: gql`
    extend type Query {
      me: User
      health: String!
    }

    type User {
      id: ID!
      name: String
      email: String!
      isPremium: Boolean!
    }

    input RegisterInput {
      name: String
      email: String!
    }

    type AuhtPayload {
      user: User!
      token: String
    }
  `,
  resolvers: {
    Query: {
      health: () => "ok",
      me: async (_: any, __: any, ctx: { db: Pool }) => {
        // TODO: read data from auth token
        return {
          id: 1,
          name: "jon doe",
          email: "jon@example.com",
          isPremium: true,
        };
      },
    },
  },
  providers: [],
});
