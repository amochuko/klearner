import UserDAO from "../user.dao";

describe("UserDAO", () => {
  let userDao: UserDAO;

  beforeEach(() => {
    userDao = new UserDAO();
  });

  it("returns an empty list when no user has registered", async () => {
    const users = await userDao.findAll();
    expect(users.length).toBe(0);
  });

  it("insert a user on register call", async () => {
    const user = await userDao.insert({
      email: "demo@mail.com",
      name: "JonDoe",
      password: "abc123z3232",
    });

    expect(user.name).toBe("JonDoe");
  });

  it("throws when an password is empty string", async () => {
    await expect(
      userDao.insert({
        email: "king@island.com",
        name: "king fisher",
        password: "",
      }),
    ).rejects.toThrow(`password_hash_check`);
  });

  it("throws when an email is empty string", async () => {
    await expect(
      userDao.insert({
        email: "",
        name: "king fisher",
        password: "qoqiwuuqyhaodie",
      }),
    ).rejects.toThrow(
      `new row for relation \"users"\ violates check constraint \"email_not_empty\"`,
    );
  });

  it("insert and return sum of users", async () => {
    const users = [
      {
        email: "abc@email.com",
        name: "king fisher",
        password: "qoqiwuuqyhaodie",
      },
      {
        email: "cde@mail.com",
        name: "trail gamer",
        password: "qoqiwuuqyhaodie",
      },
      {
        email: "efg@mail.com",
        name: "timer been",
        password: "qoqiwuuqyhaodie",
      },
    ];

    for (const u of users) {
      await userDao.insert(u);
    }

    const userArr = await userDao.findAll();
    expect(users.length).toBe(userArr.length);
  });

  it("throws on non-unique emails", async () => {
    await userDao.insert({
      email: "abc@mail.com",
      name: "king fisher",
      password: "qoqiwuuqyhaodie",
    });

    await expect(
      userDao.insert({
        email: "abc@mail.com",
        name: "tiler trail",
        password: "qwc23iwuuqyhaodie",
      }),
    ).rejects.toThrow(
      `duplicate key value violates unique constraint \"users_email_key\"`,
    );
  });

  it("fetches user by email", async () => {
    await userDao.insert({
      email: "abc@mail.com",
      name: "roser russell",
      password: "qoqiwuuqyhaodie",
    });

    const user = await userDao.findByEmail("abc@mail.com");
    expect(user.name).toBe("roser russell");
  });

  it("confirms user by id", async () => {
    const userId = "2w9wmsew1u3wd";

    const spy = jest.spyOn(userDao, "insert").mockResolvedValue({
      email: "abc@mail.com",
      name: "roser russell",
      id: userId,
      isPremium: true,
      created_at: Date.now(),
    });

    const user = await userDao.insert({
      email: "abc@mail.com",
      name: "roser russell",
      password: "qoqiwuuqyhaodie",
    });

    expect(spy).toHaveBeenCalled();
    expect(user.id).toBe(userId);
  });

  it("confirms user is update by id", async () => {
    const user = await userDao.insert({
      email: "abc@mail.com",
      name: "roser russell",
      password: "qoqiwuuqyhaodie",
    });

    const newEmail = "rogers.davis@gmail.com";
    const newName = "Rogers Davis";

    const updatedUser = await userDao.updateById(user.id, {
      name: newName,
      email: newEmail,
    });

    expect(updatedUser.name).toBe(newName);
    expect(updatedUser.email).toBe(newEmail);
  });

  it("deletes a user by id", async () => {
    const user = await userDao.insert({
      email: "abc@mail.com",
      name: "roser russell",
      password: "qoqiwuuqyhaodie",
    });

    await userDao.deleteById(user.id);

    const users = await userDao.findAll();

    expect(users).toEqual([]);
  });
});
