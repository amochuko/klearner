import { User } from "@repo/types";
import bcrypt from "bcrypt";
import { createModule, gql } from "graphql-modules";
import jwt from "jsonwebtoken";
import { Pool } from "pg";
import { appConfig } from "../../common/utils/appConfig";

const JWT_SECRET = appConfig.JWT_SECRET;
const SALT_ROUND = 10;
const EXPIRES_IN = "7d";

export const AuthModule = createModule({
  id: "auth-module",
  dirname: __dirname,
  typeDefs: gql`
    extend type Query {
      me: User
    }

    extend type Mutation {
      register(input: RegisterInput!): AuthPayload!
      login(input: LoginInput!): AuthPayload!
    }

    input RegisterInput {
      name: String!
      email: String!
      password: String!
    }
   
    input LoginInput {
      email: String!
      password: String!
    }

    type AuthPayload {
      token: String!
      user: User!
    }

    type User {
      id: ID!
      name: String!
      email: String!
      isPremium: Boolean!
    }
  `,
  resolvers: {
    Query: {
      me: async (_: any, __: any, ctx: { db: Pool; currentUser?: any }) => {
        if (!ctx.currentUser) return null;
        const result = await ctx.db.query(
          `SELECT id, name, email, is_premium
                    FROM users 
                    WHERE id = $1`,
          [ctx.currentUser.id]
        );

        return result.rows[0] || null;
      },
    },
    Mutation: {
      register: async (_: any, args: { input: any }, ctx: { db: Pool }) => {
        const { name, email, password } = args.input;

        const pwdHashed = await bcrypt.hash(password, SALT_ROUND);
        const result = await ctx.db.query(
          `INSERT INTO learning_app.users (name, email, password_hash)
                VALUES ($1, $2, $3)
                RETURNING id, name, email, is_premium`,
          [name || null, email, pwdHashed]
        );

        const user = result.rows[0];
        const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
          expiresIn: EXPIRES_IN,
        });
        
        return {
          token,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            isPremium: user.is_premium,
          },
        };
      },
      login: async (
        _: any,
        args: { email: string; password: string },
        ctx: { db: Pool }
      ) => {
        const result = await ctx.db.query(
          `SELECT id, name, email, password_hash, is_premium
            FROM learning_app.users 
            WHERE email = $1`,
          [args.email]
        );

        if (result.rows.length === 0) {
          throw new Error("Invalid credentials");
        }

        const user = result.rows[0] as User & { password_hash: string };
        const valid = await bcrypt.compare(args.password, user.password_hash);

        if (!valid) throw new Error("Invalid credentials");
        const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
          expiresIn: EXPIRES_IN,
        });

        return {
          token,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            isPremium: user.isPremium,
          },
        };
      },
    },
  },
});
