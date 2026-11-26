import type { PoolClient } from "pg";
import type { CreateCharacterInput } from "../schemas/character.js";

type SpellcastingCollections = Pick<CreateCharacterInput, "spellSlots" | "spells">;

export async function replaceCharacterSpellcastingCollections(
  client: PoolClient,
  characterId: string,
  values: { [Key in keyof SpellcastingCollections]?: SpellcastingCollections[Key] | undefined },
) {
  if (Object.hasOwn(values, "spellSlots")) {
    await client.query("DELETE FROM character_spell_slots WHERE character_id = $1", [characterId]);
    for (const slot of values.spellSlots ?? []) {
      await client.query(
        `INSERT INTO character_spell_slots (character_id, spell_level, total_slots, expended_slots)
         VALUES ($1, $2, $3, $4)`,
        [characterId, slot.spellLevel, slot.totalSlots, slot.expendedSlots],
      );
    }
  }

  if (Object.hasOwn(values, "spells")) {
    await client.query("DELETE FROM character_spells WHERE character_id = $1", [characterId]);
    for (const spell of values.spells ?? []) {
      await client.query(
        `INSERT INTO character_spells (character_id, name, spell_level, prepared, source, notes)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [characterId, spell.name, spell.spellLevel, spell.prepared, spell.source ?? null, spell.notes ?? null],
      );
    }
  }
}
