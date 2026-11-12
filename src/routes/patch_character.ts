import { Router, type Request } from "express";
import { pool } from "../db/pool.js";
import { toCharacter, type CharacterRow } from "../mappers/character.js";
import type { UpdateCharacterInput } from "../types/character.js";

const router = Router();

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function isUpdateCharacterInput(value: unknown): value is UpdateCharacterInput {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const input = value as Record<string, unknown>;
  const allowedFields = new Set([
    "name",
    "species",
    "characterClass",
    "level",
    "strength",
    "dexterity",
    "constitution",
    "intelligence",
    "wisdom",
    "charisma",
  ]);
  const keys = Object.keys(input);

  if (keys.length === 0 || keys.some((key) => !allowedFields.has(key))) {
    return false;
  }

  for (const field of ["name", "species", "characterClass"]) {
    const fieldValue = input[field];
    if (
      fieldValue !== undefined &&
      (typeof fieldValue !== "string" || fieldValue.trim() === "")
    ) {
      return false;
    }
  }

  for (const field of [
    "level",
    "strength",
    "dexterity",
    "constitution",
    "intelligence",
    "wisdom",
    "charisma",
  ]) {
    const fieldValue = input[field];
    if (fieldValue !== undefined && !isPositiveInteger(fieldValue)) {
      return false;
    }
  }

  return true;
}

router.patch(
  "/:id",
  async (
    req: Request<Record<string, string>, unknown, UpdateCharacterInput>,
    res,
  ) => {
    const { id } = req.params;

    if (
    typeof id !== "string" ||
    !/^[1-9]\d*$/.test(id) ||
    BigInt(id) > 9_223_372_036_854_775_807n
    ) {
    res.status(400).json({ error: "Character ID must be a positive integer." });
    return;
    }

    const body: unknown = req.body;

    if (!isUpdateCharacterInput(body)) {
      res.status(400).json({
        error: "Provide at least one valid character field to update.",
      });
      return;
    }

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
          body.name?.trim() ?? null,
          body.species?.trim() ?? null,
          body.characterClass?.trim() ?? null,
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