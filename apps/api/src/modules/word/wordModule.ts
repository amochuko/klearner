import { createModule, gql } from "graphql-modules";
import { Pool } from "pg";
import { WordArgs } from "../../types/types";

export const WordModule = createModule({
  id: "word-module",
  dirname: __dirname,
  typeDefs: gql`
    type Query {
      words(limit: Int = 50, category: String, level: Int): [Word!]!
      word(id: ID!): Word
    }

    type Word {
      id: ID!
      text: String!
      meaning: String
      audioUrl: String
      imageUrl: String
      category: String
      level: Int
    }
  `,
  resolvers: {
    Query: {
      words: async (_: any, args: WordArgs, ctx: { db: Pool }) => {
        const { limit, category, level } = args;
        const params: any[] = [];
        const where: string[] = [];

        if (category) {
          params.push(category);
          where.push(`category = $${params.length}`);
        }

        if (typeof level === "number") {
          params.push(level);
          where.push(`level = $${params.length}`);
        }

        params.push(limit);
        const whereSQL = where.length ? `WHERE ${where.join(" AND ")}` : "";
        console.log({ whereSQL, category, params });

        const sql = `SELECT id, text, meaning, audio_url, image_url, category, level 
                      FROM learning_app.words 
                      ${whereSQL}
                      ORDER BY text LIMIT $${params.length}`;

        const { rows } = await ctx.db.query(sql, params);
        return rows.map((r: any) => ({
          id: r.id,
          text: r.text,
          meaning: r.meaning,
          audiUrl: r.audio_url,
          imageUrl: r.image_url,
          category: r.category,
          level: r.level,
        }));
      },
      word: async (_: any, args: { id: string }, ctx: { db: Pool }) => {
        const { rows } = await ctx.db.query(
          `SELECT id, text, meaning, audio_url, image_url, category, level
            FROM learning_app.words
            WHERE id=$1`,
          [args.id]
        );

        const r = rows[0];
        if (!r) return null;

        return {
          id: r.id,
          text: r.text,
          meaning: r.meaning,
          audioUrl: r.audio_url,
          imageUrl: r.image_url,
          category: r.category,
          level: r.level,
        };
      },
    },
  },
});
