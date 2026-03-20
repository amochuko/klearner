import { createModule } from "graphql-modules";
import { userSchema } from "./typedefs/user.schema";
import { userResolver } from "./user.resolver";
import { UserService } from "./user.service";

export const UserModule = createModule({
  id: "user-module",
  dirname: __dirname,
  typeDefs: [userSchema],
  resolvers: [userResolver],
  providers: [UserService],
});
