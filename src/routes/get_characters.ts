import { Router } from "express";
import { pool } from "../db/pool.js";
import { characterSelectQuery } from "../db/character-select.js";
import { toCharacter, type CharacterRow } from "../mappers/character.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const result = await pool.query<CharacterRow>(
      `${characterSelectQuery} ORDER BY c.id`,
    );

    res.json(result.rows.map(toCharacter));
  } catch (error) {
    console.error("Failed to fetch characters:", error);
    res.status(500).json({ error: "Failed to fetch characters" });
  }
});

export default router;
