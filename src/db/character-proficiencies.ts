import type { PoolClient } from "pg";
import type { CreateCharacterInput, UpdateCharacterInput } from "../schemas/character.js";

type ProficiencyFields = Pick<
  CreateCharacterInput,
  | "savingThrowProficiencies"
  | "skillProficiencies"
  | "armorTraining"
  | "weaponProficiencies"
  | "toolProficiencies"
  | "languages"
>;

type ProficiencyField = keyof ProficiencyFields;

const proficiencyCollections: {
  field: ProficiencyField;
  table: string;
  column: string;
}[] = [
  {
    field: "savingThrowProficiencies",
    table: "character_saving_throw_proficiencies",
    column: "ability",
  },
  {
    field: "skillProficiencies",
    table: "character_skill_proficiencies",
    column: "skill",
  },
  {
    field: "armorTraining",
    table: "character_armor_trainings",
    column: "armor_category",
  },
  {
    field: "weaponProficiencies",
    table: "character_weapon_proficiencies",
    column: "proficiency",
  },
  {
    field: "toolProficiencies",
    table: "character_tool_proficiencies",
    column: "tool",
  },
  {
    field: "languages",
    table: "character_languages",
    column: "language",
  },
];

export async function replaceCharacterProficiencies(
  client: PoolClient,
  characterId: string,
  values: Partial<ProficiencyFields> | UpdateCharacterInput,
) {
  for (const collection of proficiencyCollections) {
    if (!Object.hasOwn(values, collection.field)) {
      continue;
    }

    const selectedValues = values[collection.field] as string[] | undefined;

    await client.query(
      `DELETE FROM ${collection.table} WHERE character_id = $1`,
      [characterId],
    );

    if (!selectedValues?.length) {
      continue;
    }

    await client.query(
      `INSERT INTO ${collection.table} (character_id, ${collection.column})
       SELECT $1, selected_value
       FROM unnest($2::text[]) AS selected(selected_value)
       ON CONFLICT DO NOTHING`,
      [characterId, selectedValues],
    );
  }
}
