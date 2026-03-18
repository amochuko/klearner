import { GraphQLError } from "graphql";
import { Pool } from "pg";
import { WordArgs } from "../../types/types";
import { WordService } from "./word.service";

export const wordResolver = {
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
        [args.id],
      );

      const r = rows[0];
      // if (!r) return null;
      // Make use of Error Masking
      if (!r) {
        throw new GraphQLError(
          `Word with id '${args.id}' not found.`,
          // error extensions
          {
            extensions: {
              code: "WORD_NOT_FOUND",
            },
          },
        );
      }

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
  Mutation: {
    createWord: async (_: any, args: { word: string }, ctx: any) => {
      const r = ctx.injector.get(WordService)

      const result = await r.createWord(args.word);
      return result.rows[0];
    },
  },
};

