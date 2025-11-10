import "dotenv/config";
import { createApplication } from "graphql-modules";
import { LessonModule } from "./lesson/lessonModule";
import { UserModule } from "./user/userModule";
import { WordModule } from "./word/wordModule";

export const application = createApplication({
  modules: [WordModule, UserModule, LessonModule],
  providers: [],
});
