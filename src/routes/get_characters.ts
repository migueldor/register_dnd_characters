import { Router } from "express";
import { pool } from "../db/pool.js";
import { toCharacter, type CharacterRow } from "../mappers/character.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const result = await pool.query<CharacterRow>(
      `SELECT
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
         charisma
       FROM characters
       ORDER BY id`,
    );

    res.json(result.rows.map(toCharacter));
  } catch (error) {
    console.error("Failed to fetch characters:", error);
    res.status(500).json({ error: "Failed to fetch characters" });
  }
});

export default router;
