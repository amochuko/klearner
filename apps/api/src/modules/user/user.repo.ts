import { Injectable } from "graphql-modules";
import "reflect-metadata";
import { IDAO } from "../../common/interface/dao.interface";
import { User, UserCreateInput, UserFilterInput } from "../../generated-types/graphql";
import UserDAO from "./user.dao";

@Injectable()
export class UserRepo implements IDAO<any> {
  constructor(private userDao: UserDAO) {}

  async insert(args: UserCreateInput) {
    return await this.userDao.insert(args);
  }

  async findAll(args?: UserFilterInput) {
    return await this.userDao.findAll(args);
  }

  async findById(id: string) {
    return await this.userDao.findById(id);
  }

  async findByEmail(email: string): Promise<User> {
    return await this.userDao.findByEmail(email);
  }

  async updateById(id: string, body: Partial<User>): Promise<User> {
    return await this.userDao.updateById(id, body);
  }

  async deleteById(id: string): Promise<boolean | null> {
    return await this.userDao.deleteById(id);
  }
}
