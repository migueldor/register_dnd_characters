import { Router, type Request } from "express";
import { pool } from "../db/pool.js";
import { characterSelectQuery } from "../db/character-select.js";
import { replaceCharacterProficiencies } from "../db/character-proficiencies.js";
import { replaceCharacterInventory } from "../db/character-inventory.js";
import { replaceCharacterStoryCollections } from "../db/character-story.js";
import { replaceCharacterSpellcastingCollections } from "../db/character-spellcasting.js";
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

    const client = await pool.connect();

    try {
      await client.query("BEGIN");
      const insertResult = await client.query<{ id: string }>(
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
           copper_pieces,
           silver_pieces,
           electrum_pieces,
           gold_pieces,
           platinum_pieces,
           strength,
           dexterity,
           constitution,
           intelligence,
           wisdom,
           charisma,
           appearance,
           backstory,
           personality_traits,
           ideals,
           bonds,
           flaws,
           spellcasting_ability,
           ruleset
         )
         VALUES (
           $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13,
           $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25,
           $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38,
           $39
         )
         RETURNING id`,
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
          body.copperPieces,
          body.silverPieces,
          body.electrumPieces,
          body.goldPieces,
          body.platinumPieces,
          body.strength,
          body.dexterity,
          body.constitution,
          body.intelligence,
          body.wisdom,
          body.charisma,
          body.appearance ?? null,
          body.backstory ?? null,
          body.personalityTraits ?? null,
          body.ideals ?? null,
          body.bonds ?? null,
          body.flaws ?? null,
          body.spellcastingAbility ?? null,
          body.ruleset,
        ],
      );

      const insertedCharacter = insertResult.rows[0];

      if (!insertedCharacter) {
        throw new Error("Insert did not return a character.");
      }

      await replaceCharacterProficiencies(client, insertedCharacter.id, body);
      await replaceCharacterInventory(client, insertedCharacter.id, body);
      await replaceCharacterStoryCollections(client, insertedCharacter.id, body);
      await replaceCharacterSpellcastingCollections(client, insertedCharacter.id, body);

      const result = await client.query<CharacterRow>(
        `${characterSelectQuery} WHERE c.id = $1`,
        [insertedCharacter.id],
      );
      const row = result.rows[0];

      if (!row) {
        throw new Error("Could not load the created character.");
      }

      await client.query("COMMIT");
      res.status(201).json(toCharacter(row));
    } catch (error) {
      await client.query("ROLLBACK");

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
    } finally {
      client.release();
    }
  },
);

export default router;
