import { Word } from "@klearner/types";
import { dbClient } from "./dbConfig";

const pool = dbClient.getPool();

async function seedDB() {
  // insert some words
  const words = [
    { text: "on", meaning: "position atop", category: "basic", level: 2 },
    {
      text: "to",
      meaning: "direction or preposition",
      category: "basic",
      level: 2,
    },
    { text: "go", meaning: "move", category: "basic", level: 2 },
    {
      text: "cat",
      meaning: "a small domesticated carnivorous mammal",
      category: "animals",
      level: 3,
    },
    {
      text: "dog",
      meaning: "domesticated canine",
      category: "animals",
      level: 3,
    },
  ];

  try {
    await pool.query("BEGIN");

    const insertedId: string[] = [];

    for (const w of words) {
      const result = await pool.query(
        `INSERT INTO learning_app.words (text, meaning, category, level)
            VALUES ($1,$2,$3,$4)
            RETURNING id`,
        [w.text, w.meaning, w.category, w.level]
      );

      const r = result.rows[0] as Word;

      insertedId.push(r.id);
    }

    // create a lesson using first three words
    const result = await pool.query(
      `INSERT INTO learning_app.lessons (title, description, level)
        VALUES ($1,$2,$3)
        RETURNING id`,
      ["Beginner: two-letter words", "Intro lesson with 2-letters words", 2]
    );

    const lessonId = result.rows[0].id;

    // associate words to lesson (first 3)
    for (let i = 0; i < 3; i++) {
      await pool.query(
        `INSERT INTO learning_app.lesson_words (lesson_id, word_id, ordering)
            VALUES ($1, $2, $3)`,
        [lessonId, insertedId[i], i]
      );
    }

    await pool.query("COMMIT");
    console.log("Seed complete");
  } catch (err) {
    await pool.query("ROLLBACK");

    console.error("Seed failed", err);
  } finally {
    await pool.end();
  }
}

seedDB().catch((e) => {
  console.error(e);
  process.exit(1);
});
