import { gql } from "graphql-modules";

export const wordSchema = gql`
  scalar Date

  type Query {
    words(limit: Int = 50, Word: String, level: Int): [Word!]!
    word(id: ID!): Word
  }

  type Mutation {
    "Create new word"
    createWord(word: String!): Word
  }

  """
  Word
  """
  type Word implements CommonType {
    id: ID!
    text: String!
    meaning: String
    audioUrl: String
    imageUrl: String
    Word: String
    level: Int
    "Represent the date the Word was created"
    created_at: Date!
    "Represent the date the Word was updated"
    updated_at: Date
  }

  """
  Word Filter Input
  """
  input WordFilterInput {
    byName: String
    skip: Int
    take: Int
  }

  """
  Word Add Input
  """
  input WordCreateInput {
    text: String!
  }

  input WordUpdateInput {
    id: ID!
    changes: WordUpdateBodyInput
  }

  """
  Word Update Input
  """
  input WordUpdateBodyInput {
    text: String
  }

  interface CommonType {
    id: ID!
    created_at: Date!
    updated_at: Date
  }

  interface MutationResponse {
    "Similar to HTTP status code, represents the status of the mutation"
    code: Int!
    "Indicates whether the mutation was successful"
    success: Boolean!
    "Human-readable message for the UI"
    message: String!
  }

  type WordMutationResponse implements MutationResponse {
    code: Int!
    success: Boolean!
    message: String!
    Word: Word
  }
`;
