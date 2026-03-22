import "reflect-metadata";
import { User } from "../../../../generated-types/graphql";
import UserDAO from "../../user.dao";
import { UserService } from "../../user.service";

describe("UserService", () => {
  let userService: UserService;
  let dao: UserDAO;

  beforeEach(() => {
    dao = new UserDAO();
    userService = new UserService(dao);
  });

  it("should insert user via DAO", async () => {
    const mockInsert = jest.spyOn(dao, "insert").mockResolvedValue({
      email: "me@mail.com",
      id: "juwy218saiqoam2928",
      name: "james bay",
      password: "hsgwrqe1298",
      isPremium: false,
      created_at: Date.now(),
    });

    await userService.insert({
      email: "me@mail.com",
      name: "sample 101",
      password: "hsgwrqe1298#",
    });

    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({ email: "me@mail.com" }),
    );
  });


});
