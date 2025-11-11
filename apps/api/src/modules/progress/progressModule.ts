import { createModule, gql } from "graphql-modules";
import { Pool } from "pg";

export const ProgressModule = createModule({
  id: "progress-module",
  dirname: __dirname,
  typeDefs: gql`
    extend type Query {
      myProgress: [Progress!]!
    }

    extend type Mutation {
      recordProgress(input: RecordProgressInput!): Progress!
    }

    type Progress {
      id: ID!
      lessonId: ID
      attemts: Int
      accuracy: Float
      xpEarned: Int
      completedAt: String
    }

    type RecordProgressInput {
      lessonId: ID
      attemts: Int
      accuracy: Float
      xpEarned: Int
      completedAt: String
    }
  `,
  resolvers: {
    Query: {
      myProgress: async (
        _: any,
        __: any,
        ctx: { db: Pool; currentUser?: any }
      ) => {
        if (!ctx.currentUser) throw new Error("Unauthenticated.");

        const result = await ctx.db.query(
          `SELECT if, leasson_id, attemts, accuracy::float, xp_earned, completed_at FROM learner_app.progress
                        WHERE user_id = $1
                        ORDER BY completed_at DESC 
                        LIMIT 200,
                        [ctx.currentUser.id]`
        );

        return result.rows.map((r) => ({
          id: r.id,
          lessonId: r.lesson_id,
          attempts: r.attempts,
          accuracy: Number(r.accuracy),
          xpEarned: r.xp_earned,
          completeAt: r.completed_at,
        }));
      },
    },
    Mutation: {
      recordProgress: async (
        _: any,
        args: { input: any },
        ctx: { db: Pool; currentUser?: any }
      ) => {
        if (!ctx.currentUser) throw new Error("Unauthenticated.");

        const {
          lessonId,
          attempts = 1,
          accuracy = 0,
          xpEarned = 0,
          completeAt = null,
        } = args.input;
        const result = await ctx.db.query(
          `INSERT INTO learner_app.progress (user_id, lesson_id, attempts, accuracy, xp_earned, complete_at) 
                    VALUES ($1,$2,$3,$4,$5,$6)
                    RETURNING id, lesson_id, attempts, accuracy::float, xp_earned, complete_at`,
          [
            ctx.currentUser.id,
            lessonId || null,
            attempts,
            accuracy,
            xpEarned,
            completeAt,
          ]
        );

        const r = result.rows[0];
        return {
          id: r.id,
          lessonId: r.leasson_id,
          attempts: r.attempts,
          accuracy: Number(r.accuracy),
          xpEarned: r.xp_earned,
          completeAt: r.complete_at,
        };
      },
    },
  },
});
