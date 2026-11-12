import { Router, type Request } from "express";
import { pool } from "../db/pool.js";
import { toCharacter, type CharacterRow } from "../mappers/character.js";
import type { CreateCharacterInput } from "../types/character.js";

const router = Router();

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function isCreateCharacterInput(
  value: unknown,
): value is CreateCharacterInput {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const input = value as Record<string, unknown>;

  return (
    typeof input.name === "string" &&
    input.name.trim() !== "" &&
    typeof input.species === "string" &&
    input.species.trim() !== "" &&
    typeof input.characterClass === "string" &&
    input.characterClass.trim() !== "" &&
    isPositiveInteger(input.level) &&
    isPositiveInteger(input.strength) &&
    isPositiveInteger(input.dexterity) &&
    isPositiveInteger(input.constitution) &&
    isPositiveInteger(input.intelligence) &&
    isPositiveInteger(input.wisdom) &&
    isPositiveInteger(input.charisma)
  );
}

router.post(
  "/",
  async (
    req: Request<Record<string, string>, unknown, CreateCharacterInput>,
    res,
  ) => {
    const body: unknown = req.body;

    if (!isCreateCharacterInput(body)) {
      res.status(400).json({
        error:
          "Provide a name, species, class, positive integer level, and positive integer ability scores.",
      });
      return;
    }

    try {
      const result = await pool.query<CharacterRow>(
        `INSERT INTO characters (
           name,
           species,
           character_class,
           level,
           strength,
           dexterity,
           constitution,
           intelligence,
           wisdom,
           charisma
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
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
          body.name.trim(),
          body.species.trim(),
          body.characterClass.trim(),
          body.level,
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