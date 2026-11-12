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
           charisma = COALESCE($10, charisma),
           background = CASE WHEN $11 THEN $12::text ELSE background END,
           subclass = CASE WHEN $13 THEN $14::text ELSE subclass END,
           experience_points = COALESCE($15, experience_points),
           alignment = CASE WHEN $16 THEN $17::text ELSE alignment END
         WHERE id = $18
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
          Object.hasOwn(body, "background"),
          body.background ?? null,
          Object.hasOwn(body, "subclass"),
          body.subclass ?? null,
          body.experiencePoints ?? null,
          Object.hasOwn(body, "alignment"),
          body.alignment ?? null,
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