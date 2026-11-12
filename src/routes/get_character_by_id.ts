import { Router } from "express";
import { pool } from "../db/pool.js";
import { toCharacter, type CharacterRow } from "../mappers/character.js";

const router = Router();

router.get("/:id", async (req, res) => {
  const { id } = req.params;

  if (
    !/^[1-9]\d*$/.test(id) ||
    BigInt(id) > 9_223_372_036_854_775_807n
  ) {
    res.status(400).json({ error: "Character ID must be a positive integer." });
    return;
  }

  try {
    const result = await pool.query<CharacterRow>(
      `SELECT
         id,
         name,
         species,
         character_class AS "characterClass",
         level,
         created_at AS "createdAt",
         strength,
         dexterity,
         constitution,
         intelligence,
         wisdom,
         charisma
       FROM characters
       WHERE id = $1`,
      [id],
    );

    const row = result.rows[0];

    if (!row) {
      res.status(404).json({ error: "Character not found." });
      return;
    }

    res.json(toCharacter(row));
  } catch (error) {
    console.error("Failed to fetch character:", error);
    res.status(500).json({ error: "Failed to fetch character" });
  }
});

export default router;