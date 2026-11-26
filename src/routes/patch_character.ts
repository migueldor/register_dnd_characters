import { Router, type Request } from "express";
import { pool } from "../db/pool.js";
import { characterSelectQuery } from "../db/character-select.js";
import { replaceCharacterProficiencies } from "../db/character-proficiencies.js";
import { replaceCharacterInventory } from "../db/character-inventory.js";
import { replaceCharacterStoryCollections } from "../db/character-story.js";
import { replaceCharacterSpellcastingCollections } from "../db/character-spellcasting.js";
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

    const client = await pool.connect();

    try {
      await client.query("BEGIN");
      const updateResult = await client.query<{ id: string; ruleset: "2014" | "2024" }>(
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
           speed = CASE WHEN $34 THEN $35::integer ELSE speed END,
           copper_pieces = COALESCE($36, copper_pieces),
           silver_pieces = COALESCE($37, silver_pieces),
           electrum_pieces = COALESCE($38, electrum_pieces),
           gold_pieces = COALESCE($39, gold_pieces),
           platinum_pieces = COALESCE($40, platinum_pieces),
           appearance = CASE WHEN $41 THEN $42::text ELSE appearance END,
           backstory = CASE WHEN $43 THEN $44::text ELSE backstory END,
           personality_traits = CASE WHEN $45 THEN $46::text ELSE personality_traits END,
           ideals = CASE WHEN $47 THEN $48::text ELSE ideals END,
           bonds = CASE WHEN $49 THEN $50::text ELSE bonds END,
           flaws = CASE WHEN $51 THEN $52::text ELSE flaws END,
           spellcasting_ability = CASE WHEN $53 THEN $54::text ELSE spellcasting_ability END,
           ruleset = COALESCE($55, ruleset)
         WHERE id = $56
         RETURNING id, ruleset`,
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
          body.copperPieces ?? null,
          body.silverPieces ?? null,
          body.electrumPieces ?? null,
          body.goldPieces ?? null,
          body.platinumPieces ?? null,
          Object.hasOwn(body, "appearance"),
          body.appearance ?? null,
          Object.hasOwn(body, "backstory"),
          body.backstory ?? null,
          Object.hasOwn(body, "personalityTraits"),
          body.personalityTraits ?? null,
          Object.hasOwn(body, "ideals"),
          body.ideals ?? null,
          Object.hasOwn(body, "bonds"),
          body.bonds ?? null,
          Object.hasOwn(body, "flaws"),
          body.flaws ?? null,
          Object.hasOwn(body, "spellcastingAbility"),
          body.spellcastingAbility ?? null,
          body.ruleset ?? null,
          id,
        ],
      );

      const updatedCharacter = updateResult.rows[0];

      if (!updatedCharacter) {
        await client.query("ROLLBACK");
        res.status(404).json({ error: "Character not found." });
        return;
      }

      await replaceCharacterProficiencies(client, id, body);
      await replaceCharacterInventory(client, id, body);
      if (updatedCharacter.ruleset === "2014") {
        if (body.attacks?.some((attack) => attack.mastery)) {
          await client.query("ROLLBACK");
          res.status(400).json({
            error: "Weapon mastery is only available with the 2024 ruleset.",
          });
          return;
        }
        await client.query(
          "UPDATE character_attacks SET mastery = NULL WHERE character_id = $1",
          [id],
        );
      }
      await replaceCharacterStoryCollections(client, id, body);
      await replaceCharacterSpellcastingCollections(client, id, body);

      const result = await client.query<CharacterRow>(
        `${characterSelectQuery} WHERE c.id = $1`,
        [id],
      );
      const row = result.rows[0];

      if (!row) {
        throw new Error("Could not load the updated character.");
      }

      await client.query("COMMIT");
      res.json(toCharacter(row));
    } catch (error) {
      await client.query("ROLLBACK").catch(() => undefined);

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
    } finally {
      client.release();
    }
  },
);

export default router;
