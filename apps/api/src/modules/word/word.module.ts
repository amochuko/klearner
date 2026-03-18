import { createModule } from "graphql-modules";
import { wordSchema } from "./typedefs/word.schema";
import { wordResolver } from "./word.resolver";
import { WordService } from "./word.service";

export const WordModule = createModule({
  id: "word-module",
  dirname: __dirname,
  providers: [WordService],
  typeDefs: [wordSchema],
  resolvers: [wordResolver],
});
