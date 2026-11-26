import type { PoolClient } from "pg";
import type { CreateCharacterInput } from "../schemas/character.js";

type StoryCollections = Pick<
  CreateCharacterInput,
  "features" | "alliesOrganizations"
>;

export async function replaceCharacterStoryCollections(
  client: PoolClient,
  characterId: string,
  values: { [Key in keyof StoryCollections]?: StoryCollections[Key] | undefined },
) {
  if (Object.hasOwn(values, "features")) {
    await client.query("DELETE FROM character_features WHERE character_id = $1", [
      characterId,
    ]);

    for (const feature of values.features ?? []) {
      await client.query(
        `INSERT INTO character_features (
           character_id,
           feature_type,
           name,
           description,
           source,
           acquired_at_level
         )
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          characterId,
          feature.featureType,
          feature.name,
          feature.description ?? null,
          feature.source ?? null,
          feature.acquiredAtLevel ?? null,
        ],
      );
    }
  }

  if (Object.hasOwn(values, "alliesOrganizations")) {
    await client.query(
      "DELETE FROM character_allies_organizations WHERE character_id = $1",
      [characterId],
    );

    for (const entry of values.alliesOrganizations ?? []) {
      await client.query(
        `INSERT INTO character_allies_organizations (
           character_id,
           entry_type,
           name,
           relationship,
           notes
         )
         VALUES ($1, $2, $3, $4, $5)`,
        [
          characterId,
          entry.entryType,
          entry.name,
          entry.relationship ?? null,
          entry.notes ?? null,
        ],
      );
    }
  }
}
