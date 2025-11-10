/* eslint-disable no-undef */
import { generateSlug } from "../generate-slug";

describe("generateSlug", () => {
  it("it parse a label to kebab and returns the lowercase", () => {
    const res = generateSlug("This is it");
    expect(res).toBe("this-is-it");
  });

  it("it parse PascalCase to kebab and returns the lowercase", () => {
    const res = generateSlug("This Is It");
    expect(res).toBe("this-is-it");
  });

  it("it parse camelCase to kebab and returns the lowercase", () => {
    const res = generateSlug("thisIsIt");
    expect(res).toBe("this-is-it");
  });
});
