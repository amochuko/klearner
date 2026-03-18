import { Application, gql, testkit } from "graphql-modules";
import { WordModule } from "../word.module";
import { WordService } from "../word.service";

describe("Testing WordModule", () => {
  //NOTE: testing a module means creating an application

  let app: Application;

  beforeEach(() => {
    app = testkit.testModule(WordModule);
  });

  it("test wordModule", () => {
    expect(app.schema.getQueryType()).toBeDefined();
  });

  it("creates a word and returns the same", async () => {
    app = testkit.testModule(WordModule, {
      providers: [WordService],
    });

    const result = await testkit.execute(app, {
      document: gql`
        mutation CWord($word: String!) {
          createWord(word: $word) {
            id
            text
          }
        }
      `,
      variableValues: {
        word: "Rain Fail",
      },
    });

    const d = result;
    console.log(d);
  });
});

// const result = await testkit.execute(app, {
//   document: gql`
//     query {
//       word(id: "235932") {
//         text
//         id
//       }
//     }
//   `,
// });
