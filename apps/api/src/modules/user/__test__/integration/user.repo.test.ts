import { User } from "../../../../generated-types/graphql";
import UserDAO from "../../user.dao";
import { UserRepo } from "../../user.repo";

describe("UserRepo", () => {
  let userRepo: UserRepo;

  beforeEach(() => {
    userRepo = new UserRepo(new UserDAO());
  });

  afterEach(() => {
    // userRepo = null;
  });

  it("should save and retrieve user", async () => {
    const user: Partial<User> = {
      email: "me@mail.com",
      name: "jack fisher",
    };

    await userRepo.insert(user);
    const found = await userRepo.findByEmail("me@mail.com");

    expect(found.email).toBe(user.email);
  });

  it("should save, retrieve, delete and return empty list", async () => {
    const user: Partial<User> = {
      email: "me@mail.com",
      name: "jack fisher",
    };

    const u = await userRepo.insert(user);
    const found = await userRepo.findById(u.id);

    const isDeleted = await userRepo.deleteById(found.id);
    expect(isDeleted).toBeTruthy();

    const allUsers = await userRepo.findAll();
    expect(allUsers.length).toBe(0);
  });
});
