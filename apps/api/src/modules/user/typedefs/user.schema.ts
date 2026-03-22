import { gql } from "graphql-modules";

export const userSchema = gql`
  scalar Date

  extend type Query {
    user: User
    users(args: UserFilterInput): [User!]!
    userByEmail(email: String!): User
    userById(id: ID!): User
  }

  extend type Mutation {
    createUser(input: UserCreateInput!): UserMutationResponse!
    updateUserById(id: ID, body: UserUpdateInput): UserMutationResponse!
    deleteUserById(id: ID): Boolean
  }

  type User implements CommonType {
    id: ID!
    name: String!
    email: String!
    isPremium: Boolean
    password: String!
    created_at: Date!
    updated_at: Date
  }

  input UserCreateInput {
    name: String!
    email: String!
    password: String!
  }

  input UserUpdateInput {
    name: String!
    email: String!
    password: String!
  }

  input UserFilterInput {
    filter: UserFilterArgsInput
  }

  input UserFilterArgsInput {
    isPremium: Boolean
    skip: Int
    take: Int
    term: String
  }

  type UserMutationResponse implements MutationResponse {
    code: Int!
    success: Boolean!
    message: String!
    users: [User!]!
  }
`;
