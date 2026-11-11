import "dotenv/config";
import { Client } from "pg";

const client = new Client({
  connectionString: process.env.DATABASE_URL,
});

async function checkDatabase() {
  try {
    await client.connect();

    const inserted = await client.query(
      `INSERT INTO characters (name, species, character_class, level)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, species, character_class, level, created_at`,
      ["Thorin", "Dwarf", "Fighter", 1],
    );

    const character = inserted.rows[0];
    console.log("Inserted character:", character);

    const selected = await client.query(
      `SELECT id, name, species, character_class, level, created_at
       FROM characters
       WHERE id = $1`,
      [character.id],
    );

    console.log("Read character:", selected.rows[0]);
  } catch (error) {
    console.error("Database operation failed:", error);
  } finally {
    await client.end();
  }
}

checkDatabase();