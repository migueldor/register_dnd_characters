/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */
export const shorthands = undefined;

/** @param pgm {import('node-pg-migrate').MigrationBuilder} */
export const up = (pgm) => {
  pgm.addColumns("characters", {
    spellcasting_ability: {
      type: "text",
      check: "spellcasting_ability IS NULL OR spellcasting_ability IN ('strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma')",
    },
  });

  pgm.createTable("character_spell_slots", {
    id: "id",
    character_id: {
      type: "bigint",
      notNull: true,
      references: "characters",
      onDelete: "CASCADE",
    },
    spell_level: { type: "integer", notNull: true, check: "spell_level BETWEEN 1 AND 9" },
    total_slots: { type: "integer", notNull: true, check: "total_slots >= 0" },
    expended_slots: { type: "integer", notNull: true, default: 0, check: "expended_slots >= 0 AND expended_slots <= total_slots" },
  });
  pgm.addConstraint("character_spell_slots", "character_spell_slots_character_level_unique", {
    unique: ["character_id", "spell_level"],
  });

  pgm.createTable("character_spells", {
    id: "id",
    character_id: {
      type: "bigint",
      notNull: true,
      references: "characters",
      onDelete: "CASCADE",
    },
    name: { type: "text", notNull: true, check: "length(trim(name)) > 0" },
    spell_level: { type: "integer", notNull: true, check: "spell_level BETWEEN 0 AND 9" },
    prepared: { type: "boolean", notNull: true, default: false },
    source: { type: "text" },
    notes: { type: "text" },
  });
  pgm.createIndex("character_spells", "character_id");
};

/** @param pgm {import('node-pg-migrate').MigrationBuilder} */
export const down = (pgm) => {
  pgm.dropTable("character_spells");
  pgm.dropTable("character_spell_slots");
  pgm.dropColumns("characters", ["spellcasting_ability"]);
};
