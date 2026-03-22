import "reflect-metadata";
import { User } from "../../../../generated-types/graphql";
import UserDAO from "../../user.dao";
import { UserService } from "../../user.service";

describe("UserService", () => {
  let userService: UserService;
  let dao: UserDAO;

  const mockUser = {
    id: "1",
    email: "m@mail.com",
    name: "test",
    created_at: Date.now(),
    isPremium: true,
    password: "wyhsg123",
  };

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

  it("should findAll users with filter", async () => {
    const users: User[] = [
      {
        email: "me@mail.com",
        id: "juwy218saiqoam2928",
        name: "james bay",
        password: "hsgwrqe1298",
        isPremium: false,
        created_at: Date.now(),
      },
      {
        email: "me2@mail.com",
        id: "1p2juwaxy218saiqoam2928",
        name: "james bay",
        password: "hsgwrqe1298",
        isPremium: false,
        created_at: Date.now(),
      },
      {
        email: "me3@mail.com",
        id: "juwy218saiqoam29jhqpao28",
        name: "james bay",
        password: "hsgwrqe1298",
        isPremium: false,
        created_at: Date.now(),
      },
    ];

    const mockFindAll = jest.spyOn(dao, "findAll").mockResolvedValue(users);

    const result = await userService.findAll({
      filter: { isPremium: true },
    });

    expect(mockFindAll).toHaveBeenCalledWith({ filter: { isPremium: true } });
    expect(result).toEqual(users);
  });

  it("should findById", async () => {
    const mockFindById = jest
      .spyOn(dao, "findById")
      .mockResolvedValue(mockUser);

    const result = await userService.findById("1");

    expect(mockFindById).toHaveBeenCalledWith("1");
    expect(result).toEqual(mockUser);
  });

  it("should findByEmail", async () => {
    const user = { ...mockUser, password_hash: "2iuwy18272" };
    const mockFindByEmail = jest
      .spyOn(dao, "findByEmail")
      .mockResolvedValue(user);

    const result = await userService.findByEmail("m@mail.com");

    expect(mockFindByEmail).toHaveBeenCalledWith("m@mail.com");
    expect(result).toEqual(user);
  });

  it("should fdeleteById", async () => {
    const mockDeleteById = jest
      .spyOn(dao, "deleteById")
      .mockResolvedValue(true);

    const result = await userService.deleteById("1");

    expect(mockDeleteById).toHaveBeenCalledWith("1");
    expect(result).toBeTruthy();
  });

  it("should updateById", async () => {
    const mockUser = {
      id: "1",
      email: "my@mail.com",
      name: "test",
      created_at: Date.now(),
      isPremium: true,
      password: "wyhsg123",
    };

    const mockUpdateById = jest
      .spyOn(dao, "updateById")
      .mockResolvedValue(mockUser);

    const user = await userService.insert({
      email: "abcdef@mail.com",
      name: "test",
      password: "wyhsg123",
    });
    const result = await userService.updateById(user.id, { email: "my@mail.com" });

    expect(mockUpdateById).toHaveBeenCalledWith(user.id, { email: "my@mail.com" });
    expect(result).toMatchObject(expect.objectContaining({ email: "my@mail.com" }));
  });
});
