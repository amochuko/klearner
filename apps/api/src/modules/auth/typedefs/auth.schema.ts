import { gql } from "graphql-modules";

export const authSchema = gql`
  scalar Date

  extend type Query {
    me: User
  }

  extend type Mutation {
    register(input: AuthRegisterInput!): AuthPayload!
    login(input: AuthLoginInput!): AuthPayload!
  }

  input AuthRegisterInput {
    name: String!
    email: String!
    password: String!
  }

  input AuthLoginInput {
    email: String!
    password: String!
  }

  type AuthPayload {
    token: String!
    user: User!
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
`;
