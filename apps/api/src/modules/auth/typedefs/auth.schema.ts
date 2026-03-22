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

  type AuthPayload implements MutationResponse {
    token: String!
    user: User!
    success: Boolean!
    message: String!
    code: Int!
  }
`;
