import { gql } from "graphql-modules";

export const authSchema = gql`
  scalar Date

  extend type Query {
    me: User
  }

  extend type Mutation {
    register(input: AuthRegisterInput!): AuthPayloadResponse!
    login(input: AuthLoginInput!): AuthPayloadResponse!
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

  type AuthPayloadResponse implements BaseMutationResponse {
    token: String!
    user: User!
    success: Boolean!
    message: String!
    code: Int!
  }
`;
