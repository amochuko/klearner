import { Inject, Injectable, Scope } from "graphql-modules";
import { Pool } from "pg";
import "reflect-metadata";
import { DB_TOKEN } from "../../db/db_token";

@Injectable({
  scope: Scope.Singleton,
})
export class WordService {
  // constructor(@Inject(DB_TOKEN) private db: Pool) {}

  async word(id: string) {}

  async createWord(word: string) {
    // return this.db.query(
    //   `INSERT INTO learning_app.words (text) 
    // VALUES ($1)
    //  RETURNING id, text`,
    //   [word],
    // );
  }
}
