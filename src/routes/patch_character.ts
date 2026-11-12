import { Router, type Request } from "express";
import { pool } from "../db/pool.js";
import { toCharacter, type CharacterRow } from "../mappers/character.js";
import {
  characterIdSchema,
  updateCharacterSchema,
} from "../schemas/character.js";

const router = Router();

router.patch(
  "/:id",
  async (req: Request<Record<string, string>, unknown, unknown>, res) => {
    const parsedId = characterIdSchema.safeParse(req.params.id);

    if (!parsedId.success) {
      res.status(400).json({
        error: "Invalid character ID.",
        details: parsedId.error.issues,
      });
      return;
    }

    const parsedBody = updateCharacterSchema.safeParse(req.body);

    if (!parsedBody.success) {
      res.status(400).json({
        error: "Invalid character update.",
        details: parsedBody.error.issues,
      });
      return;
    }

    const id = parsedId.data;
    const body = parsedBody.data;

    try {
      const result = await pool.query<CharacterRow>(
        `UPDATE characters
         SET
           name = COALESCE($1, name),
           species = COALESCE($2, species),
           character_class = COALESCE($3, character_class),
           level = COALESCE($4, level),
           strength = COALESCE($5, strength),
           dexterity = COALESCE($6, dexterity),
           constitution = COALESCE($7, constitution),
           intelligence = COALESCE($8, intelligence),
           wisdom = COALESCE($9, wisdom),
           charisma = COALESCE($10, charisma)
         WHERE id = $11
         RETURNING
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
           charisma`,
        [
          body.name ?? null,
          body.species ?? null,
          body.characterClass ?? null,
          body.level ?? null,
          body.strength ?? null,
          body.dexterity ?? null,
          body.constitution ?? null,
          body.intelligence ?? null,
          body.wisdom ?? null,
          body.charisma ?? null,
          id,
        ],
      );

      const row = result.rows[0];

      if (!row) {
        res.status(404).json({ error: "Character not found." });
        return;
      }

      res.json(toCharacter(row));
    } catch (error) {
      console.error("Failed to update character:", error);
      res.status(500).json({ error: "Failed to update character" });
    }
  },
);

export default router;