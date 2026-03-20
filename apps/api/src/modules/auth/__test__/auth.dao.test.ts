import AuthDAO from "../auth.dao";

describe("AuthDao", () => {
  let authDao: AuthDAO;

  beforeEach(() => {
    authDao = new AuthDAO();
  });

  it("returns an empty list when no user has registered", async () => {
    const users = await authDao.findAll();
    expect(users.length).toBe(0);
  });


});
