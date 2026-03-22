import { createLogger } from "graphql-yoga";
import { IDAO } from "../../common/interface/dao.interface";
import { sql } from "../../db/dbConfig";

import { User, UserCreateInput, UserFilterInput } from "../../generated-types/graphql";
import {
  UserCreationError,
  UserFindAllError,
  UserNotFoundError,
} from "./user.error";

const logger = createLogger("error");

export default class UserDAO implements IDAO<any> {
  async findAll(args?: UserFilterInput): Promise<User[]> {
    try {
      const conditions: string[] = [];
      const params: any[] = [];
      let paramIndex = 1;

      if (args?.filter?.isPremium) {
        // conditions.push(`name ILIKE ($${paramIndex++})`);
        conditions.push(`isPremium = ($${paramIndex++})`);
        params.push(`${args.filter.isPremium}%`);
      }

      let text = `SELECT * FROM learning_app.users`;

      if (conditions.length > 0) {
        text += ` WHERE ${conditions.join(" AND ")}`;
      }

      text += ` ORDER BY id ASC`;

      if (args?.filter?.take) {
        text += ` LIMIT ($${paramIndex++})`;
        params.push(args.filter.take);
      }

      if (args?.filter?.skip) {
        text += ` OFFSET ($${paramIndex++})`;
        params.push(args.filter.skip);
      }

      const res = await sql({ text, params });

      return res.rows;
    } catch (err) {
      logger.error(UserDAO.name, err);

      if (err instanceof Error) {
        throw err.message;
      }

      throw new UserFindAllError();
    }
  }

  async findByEmail(email: string): Promise<User & { password_hash: string }> {
    try {
      const result = await sql({
        text: `SELECT id, name, email, is_premium, password_hash
                    FROM learning_app.users
        WHERE email = ($1)`,
        params: [email],
      });

      if (!result.rowCount) {
        throw new UserNotFoundError();
      }

      return result.rows[0];
    } catch (err) {
      logger.error(UserDAO.name, err);
      throw new UserNotFoundError();
    }
  }

  async findById(id: string): Promise<User> {
    try {
      const result = await sql({
        text: `SELECT id, name, email, is_premium
                    FROM learning_app.users
        WHERE id = ($1)`,
        params: [id],
      });

      if (!result.rowCount) {
        throw new UserNotFoundError();
      }

      return result.rows[0];
    } catch (err) {
      logger.error(UserDAO.name, err);
      throw new UserNotFoundError();
    }
  }

  async updateById(id: string, body: Partial<User>): Promise<User> {
    try {
      const keys = Object.keys(body) as (keyof typeof body)[];

      const setClause = keys.map((k, i) => `${k} = ($${i + 1})`).join(", ");
      const values = keys.map((k) => body[k]);
      const query = `UPDATE learning_app.users
      SET ${setClause}
      WHERE id = ($${keys.length + 1})
      RETURNING *`;
      
      const result = await sql({
        text: query,
        params: [...values, id],
      });

      if (!result.rowCount) {
        throw new UserNotFoundError(`User with id '${id}' not found.`);
      }

      return result.rows[0];
    } catch (err) {
      logger.error(UserDAO.name, err);
      throw new UserNotFoundError();
    }
  }

  async deleteById(id: string): Promise<boolean> {
    try {
      const res = await sql({
        text: `DELETE FROM learning_app.users
                WHERE id = ($1)
                RETURNING *`,
        params: [id],
      });

      if (!res.rowCount) {
        throw new UserNotFoundError(`User with id '${id}' not found.`);
      }

      return true;
    } catch (err) {
      logger.error(UserDAO.name, err);
      throw new UserNotFoundError();
    }
  }

  async insert(args: UserCreateInput): Promise<User> {
    try {
      const result = await sql({
        text: `INSERT INTO learning_app.users (name, email, password_hash)
                    VALUES ($1, $2, $3)
                    RETURNING id, name, email, is_premium, password_hash;`,
        params: [args.name, args.email, args.password],
      });

      if (!result.rowCount) {
        throw new UserCreationError();
      }

      return result.rows[0];
    } catch (err: any) {
      logger.error(UserDAO.name, err);

      const msg = err?.message || "";

      if (/duplicate key value.*users_name_key/i.test(msg)) {
        throw new UserCreationError("name already exists.");
      }

      if (/violates check constraint*users_name_non_empty/i.test(msg)) {
        throw new UserCreationError("name must not be empty.");
      }

      if (/relation ".*" does not exist/i.test(msg)) {
        logger.error("Database table 'learning_app.users' does not exists");
        throw new UserCreationError("DB domain error.");
      }

      throw new UserCreationError(err);
    }
  }
}
