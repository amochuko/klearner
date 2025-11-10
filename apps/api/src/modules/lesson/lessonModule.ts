import { createModule, gql } from "graphql-modules";
import { Pool } from "pg";

interface LessonArgs {
  level?: number;
  category?: string;
}

export const LessonModule = createModule({
  id: "lesson-module",
  dirname: __dirname,
  typeDefs: gql`
    extend type Query {
      lessons(level: Int, category: String): [Lesson!]!
      lesson(id: ID!): Lesson
    }

    type Lesson {
      id: ID!
      title: String!
      description: String
      level: Int
      words: [Word]
    }

    type Word {
      id: ID!
      text: String!
      meaning: String
    }
  `,
  resolvers: {
    Query: {
      lessons: async (_: any, args: LessonArgs, ctx: { db: Pool }) => {
        const { level, category } = args;
        const params: any[] = [];
        const where: string[] = [];

        if (typeof level === "number") {
          params.push(level);
          where.push(`l.level = $${params.length}`);
        }

        if (category) {
          params.push(category);
          where.push(`w.category = $${params.length}`);
        }

        const whereSQL = where.length ? `WHERE ${where.join(" AND ")}` : "";
        const sql = `SELECT l.id as lesson_id, l.title, l.description, l.level, 
                json_agg(json_build_object('id', w.id, 'text', w.text, 'meaning', w.meaning)) as words
            FROM learning_app.lessons l
            LEFT JOIN learning_app.lesson_words lw ON lw.lesson_id = l.id
            LEFT JOIN learning_app.words w ON w.id = lw.word_id
            ${whereSQL}
            GROUP BY l.id
            ORDER BY l.level
            LIMIT 100
        `;

        const { rows } = await ctx.db.query(sql, params);
        return rows.map((r: any) => ({
          id: r.lesson_id,
          title: r.title,
          description: r.description,
          level: r.level,
          words: r.words || [],
        }));
      },
      lesson: async (_: any, args: { id: string }, ctx: { db: Pool }) => {
        const result = await ctx.db.query(
          `SELECT l.id as lesson_id, l.title, l.description, l.level, 
            json_agg(json_build_object('id', w.id, 'text', w.text, 'meaning', w.meaning)) as words
            FROM learning_app.lessons l
            LEFT JOIN learning_app.lesson_words lw ON lw.lesson_id = l.id
            LEFT JOIN learning_app.words w ON w.id = lw.word_id
            WHERE l.id = $1 
            GROUP BY l.id
            `,
          [args.id]
        );

        const r = result.rows[0];
        if (!r) return null;

        return {
          id: r.lesson_id,
          title: r.title,
          description: r.description,
          level: r.level,
          words: r.words || [],
        };
      },
    },
  },
});
