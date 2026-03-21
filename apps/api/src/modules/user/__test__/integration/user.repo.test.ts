import { UserCreateInput } from "../../../../generated-types/graphql";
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
    const user: UserCreateInput = {
      email: "me@mail.com",
      name: "jack fisher",
      password: "wieyeow2432",
    };

    await userRepo.insert(user);
    const found = await userRepo.findByEmail("me@mail.com");

    expect(found.email).toBe(user.email);
  });

  it("should save, retrieve, delete and return empty list", async () => {
    const user: UserCreateInput = {
      email: "me@mail.com",
      name: "jack fisher",
      password: "eiiwyowoo2933",
    };

    const u = await userRepo.insert(user);
    const found = await userRepo.findById(u.id);

    const isDeleted = await userRepo.deleteById(found.id);
    expect(isDeleted).toBeTruthy();

    const allUsers = await userRepo.findAll();
    expect(allUsers.length).toBe(0);
  });

  it("should save, retrieve, and update user", async () => {
    const user: UserCreateInput = {
      email: "me@mail.com",
      name: "jack fisher",
      password: "aduepw2342",
    };

    const found = await userRepo.insert(user);

    const updated = await userRepo.updateById(found.id, {
      email: "you@email.com",
    });

    expect(found.email).toBe("me@mail.com");
    expect(updated.email).toBe("you@email.com");

    const allUsers = await userRepo.findAll();

    expect(allUsers).toHaveLength(1);
    expect(allUsers[0]).toHaveProperty("email", "you@email.com");
  });
});
