/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */
export const shorthands = undefined;

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const up = (pgm) => {
  pgm.addColumns("characters", {
    appearance: { type: "text" },
    backstory: { type: "text" },
    personality_traits: { type: "text" },
    ideals: { type: "text" },
    bonds: { type: "text" },
    flaws: { type: "text" },
  });

  pgm.createTable("character_features", {
    id: "id",
    character_id: {
      type: "bigint",
      notNull: true,
      references: "characters",
      onDelete: "CASCADE",
    },
    feature_type: {
      type: "text",
      notNull: true,
      check: "feature_type IN ('class_feature', 'species_trait', 'feat', 'other')",
    },
    name: { type: "text", notNull: true, check: "length(trim(name)) > 0" },
    description: { type: "text" },
    source: { type: "text" },
    acquired_at_level: {
      type: "integer",
      check: "acquired_at_level IS NULL OR acquired_at_level > 0",
    },
  });
  pgm.createIndex("character_features", "character_id");

  pgm.createTable("character_allies_organizations", {
    id: "id",
    character_id: {
      type: "bigint",
      notNull: true,
      references: "characters",
      onDelete: "CASCADE",
    },
    entry_type: {
      type: "text",
      notNull: true,
      check: "entry_type IN ('ally', 'organization')",
    },
    name: { type: "text", notNull: true, check: "length(trim(name)) > 0" },
    relationship: { type: "text" },
    notes: { type: "text" },
  });
  pgm.createIndex("character_allies_organizations", "character_id");
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  pgm.dropTable("character_allies_organizations");
  pgm.dropTable("character_features");
  pgm.dropColumns("characters", [
    "appearance",
    "backstory",
    "personality_traits",
    "ideals",
    "bonds",
    "flaws",
  ]);
};
