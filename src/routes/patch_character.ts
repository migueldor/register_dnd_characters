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
           alignment = CASE WHEN $16 THEN $17::text ELSE alignment END,
           armor_class = CASE WHEN $18 THEN $19::integer ELSE armor_class END,
           shield = COALESCE($20, shield),
           current_hit_points = CASE WHEN $21 THEN $22::integer ELSE current_hit_points END,
           maximum_hit_points = CASE WHEN $23 THEN $24::integer ELSE maximum_hit_points END,
           temporary_hit_points = COALESCE($25, temporary_hit_points),
           hit_die_type = CASE WHEN $26 THEN $27::text ELSE hit_die_type END,
           hit_dice_spent = COALESCE($28, hit_dice_spent),
           death_save_successes = COALESCE($29, death_save_successes),
           death_save_failures = COALESCE($30, death_save_failures),
           heroic_inspiration = COALESCE($31, heroic_inspiration),
           size = CASE WHEN $32 THEN $33::text ELSE size END,
           speed = CASE WHEN $34 THEN $35::integer ELSE speed END
         WHERE id = $36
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
          Object.hasOwn(body, "armorClass"),
          body.armorClass ?? null,
          body.shield ?? null,
          Object.hasOwn(body, "currentHitPoints"),
          body.currentHitPoints ?? null,
          Object.hasOwn(body, "maximumHitPoints"),
          body.maximumHitPoints ?? null,
          body.temporaryHitPoints ?? null,
          Object.hasOwn(body, "hitDieType"),
          body.hitDieType ?? null,
          body.hitDiceSpent ?? null,
          body.deathSaveSuccesses ?? null,
          body.deathSaveFailures ?? null,
          body.heroicInspiration ?? null,
          Object.hasOwn(body, "size"),
          body.size ?? null,
          Object.hasOwn(body, "speed"),
          body.speed ?? null,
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

      console.error("Failed to update character:", error);
      res.status(500).json({ error: "Failed to update character" });
    }
  },
);

export default router;
