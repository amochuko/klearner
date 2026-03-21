import { Injectable } from "graphql-modules";
import "reflect-metadata";
import { IDAO } from "../../common/interface/dao.interface";
import UserDAO from "./user.dao";

@Injectable()
export class UserRepo implements IDAO<any> {
  constructor(private userDao: UserDAO) {}

  async insert(args: any) {
    return await this.userDao.insert(args);
  }

  findAll(args?: any): Promise<any[]> {
    throw new Error("Method not implemented.");
  }

  findById(id: string): Promise<any> {
    throw new Error("Method not implemented.");
  }

  async findByEmail(email: string): Promise<any> {
    return this.userDao.findByEmail(email);
  }

  updateById(id: string, body: Partial<any>): Promise<any> {
    throw new Error("Method not implemented.");
  }
  
  deleteById(id: string): Promise<boolean | null> {
    throw new Error("Method not implemented.");
  }
}
