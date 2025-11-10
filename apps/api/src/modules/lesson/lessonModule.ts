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
      lessons(level: Int, category: String!): [Lesson!]!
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

});
