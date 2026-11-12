import { Router, type Request } from "express";
import { pool } from "../db/pool.js";
import { toCharacter, type CharacterRow } from "../mappers/character.js";
import { createCharacterSchema } from "../schemas/character.js";

const router = Router();

router.post(
  "/",
  async (req: Request<Record<string, string>, unknown, unknown>, res) => {
    const parsed = createCharacterSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        error: "Invalid character data.",
        details: parsed.error.issues,
      });
      return;
    }

    const body = parsed.data;

    try {
      const result = await pool.query<CharacterRow>(
        `INSERT INTO characters (
           name,
           species,
           character_class,
           level,
           background,
           subclass,
           experience_points,
           alignment,
           strength,
           dexterity,
           constitution,
           intelligence,
           wisdom,
           charisma
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
         RETURNING
           id,
           name,
           species,
           character_class AS "characterClass",
           level,
           background,
           subclass,
           experience_points AS "experiencePoints",
           alignment,
           created_at AS "createdAt",
           strength,
           dexterity,
           constitution,
           intelligence,
           wisdom,
           charisma`,
        [
          body.name,
          body.species,
          body.characterClass,
          body.level,
          body.background,
          body.subclass ?? null,
          body.experiencePoints,
          body.alignment ?? null,
          body.strength,
          body.dexterity,
          body.constitution,
          body.intelligence,
          body.wisdom,
          body.charisma,
        ],
      );

      const row = result.rows[0];

      if (!row) {
        throw new Error("Insert did not return a character.");
      }

      res.status(201).json(toCharacter(row));
    } catch (error) {
      console.error("Failed to create character:", error);
      res.status(500).json({ error: "Failed to create character" });
    }
  },
);

export default router;
