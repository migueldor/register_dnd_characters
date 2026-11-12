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
           armor_class,
           shield,
           current_hit_points,
           maximum_hit_points,
           temporary_hit_points,
           hit_die_type,
           hit_dice_spent,
           death_save_successes,
           death_save_failures,
           heroic_inspiration,
           size,
           speed,
           strength,
           dexterity,
           constitution,
           intelligence,
           wisdom,
           charisma
         )
         VALUES (
           $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13,
           $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26
         )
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
           armor_class AS "armorClass",
           shield,
           current_hit_points AS "currentHitPoints",
           maximum_hit_points AS "maximumHitPoints",
           temporary_hit_points AS "temporaryHitPoints",
           hit_die_type AS "hitDieType",
           hit_dice_spent AS "hitDiceSpent",
           death_save_successes AS "deathSaveSuccesses",
           death_save_failures AS "deathSaveFailures",
           heroic_inspiration AS "heroicInspiration",
           size,
           speed,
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
          body.armorClass ?? null,
          body.shield,
          body.currentHitPoints ?? null,
          body.maximumHitPoints ?? null,
          body.temporaryHitPoints,
          body.hitDieType ?? null,
          body.hitDiceSpent,
          body.deathSaveSuccesses,
          body.deathSaveFailures,
          body.heroicInspiration,
          body.size ?? null,
          body.speed ?? null,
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
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "23514"
      ) {
        res.status(400).json({
          error: "Character values do not satisfy the database constraints.",
        });
        return;
      }

      console.error("Failed to create character:", error);
      res.status(500).json({ error: "Failed to create character" });
    }
  },
);

export default router;
