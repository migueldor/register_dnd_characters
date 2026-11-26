import type { PoolClient } from "pg";
import type { CreateCharacterInput } from "../schemas/character.js";

type InventoryFields = Pick<CreateCharacterInput, "items" | "attacks">;

export async function replaceCharacterInventory(
  client: PoolClient,
  characterId: string,
  values: { [Key in keyof InventoryFields]?: InventoryFields[Key] | undefined },
) {
  if (Object.hasOwn(values, "items")) {
    await client.query("DELETE FROM character_items WHERE character_id = $1", [
      characterId,
    ]);

    for (const item of values.items ?? []) {
      await client.query(
        `INSERT INTO character_items (
           character_id,
           item_type,
           name,
           quantity,
           weight,
           value_copper,
           description,
           equipped,
           armor_category,
           armor_class_base,
           armor_class_dex_bonus,
           armor_class_max_dex_bonus,
           requires_attunement,
           attuned
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [
          characterId,
          item.itemType,
          item.name,
          item.quantity,
          item.weight ?? null,
          item.valueCopper ?? null,
          item.description ?? null,
          item.equipped,
          item.armorCategory ?? null,
          item.armorClassBase ?? null,
          item.armorClassDexBonus ?? null,
          item.armorClassMaxDexBonus ?? null,
          item.requiresAttunement,
          item.attuned,
        ],
      );
    }
  }

  if (Object.hasOwn(values, "attacks")) {
    await client.query("DELETE FROM character_attacks WHERE character_id = $1", [
      characterId,
    ]);

    for (const attack of values.attacks ?? []) {
      await client.query(
        `INSERT INTO character_attacks (
           character_id,
           attack_type,
           name,
           attack_bonus_or_dc,
           damage,
           damage_type,
           range,
           mastery,
           notes
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          characterId,
          attack.attackType,
          attack.name,
          attack.attackBonusOrDc ?? null,
          attack.damage ?? null,
          attack.damageType ?? null,
          attack.range ?? null,
          attack.mastery ?? null,
          attack.notes ?? null,
        ],
      );
    }
  }
}
