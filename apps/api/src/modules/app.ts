import "dotenv/config";
import { createApplication } from "graphql-modules";
import { AuthModule } from "./auth/auth.module";
import { LessonModule } from "./lesson/lesson.module";
import { MatchModule } from "./match/matchModule";
import { ProgressModule } from "./progress/progress.module";
import { UserModule } from "./user/user.module";
import { WordModule } from "./word/word.module";
import { BaseModule } from "./base/base.module";

export const graphModuleAapp = createApplication({
  modules: [
    BaseModule,
    WordModule,
    UserModule,
    LessonModule,
    ProgressModule,
    MatchModule,
    AuthModule,
  ],
  providers: [],
});
