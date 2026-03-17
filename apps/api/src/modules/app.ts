import "dotenv/config";
import { createApplication } from "graphql-modules";
import { AuthModule } from "./auth/authModule";
import { LessonModule } from "./lesson/lessonModule";
import { MatchModule } from "./match/matchModule";
import { ProgressModule } from "./progress/progressModule";
import { WordModule } from "./word/wordModule";
import { UserModule } from "./user/userModule";

export const graphModuleAapp = createApplication({
  modules: [
    WordModule,
    UserModule,
    LessonModule,
    ProgressModule,
    MatchModule,
    AuthModule,
  ],
  providers: [],
});
