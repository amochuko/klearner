import { Injectable } from "graphql-modules";
import { User, UserCreateInput, UserFilterInput } from "../../generated-types/graphql";
import UserDAO from "./user.dao";

@Injectable()
export class UserService implements UserDAO {
  constructor(private userDao: UserDAO) {}

  async findAll(args?: UserFilterInput): Promise<User[]> {
    return await this.userDao.findAll(args);
  }

  async findByEmail(email: string): Promise<User & { password_hash: string }> {
    return await this.userDao.findByEmail(email);
  }

  async findById(id: string): Promise<User> {
    return await this.userDao.findById(id);
  }

  async updateById(id: string, body: Partial<User>): Promise<User> {
    return await this.userDao.updateById(id, body);
  }

  async deleteById(id: string): Promise<boolean> {
    return await this.userDao.deleteById(id);
  }

  async insert(args: UserCreateInput): Promise<User> {
    return await this.userDao.insert(args);
  }
}
