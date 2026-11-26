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
  pgm.createTable("character_saving_throw_proficiencies", {
    character_id: {
      type: "bigint",
      notNull: true,
      references: "characters",
      onDelete: "CASCADE",
    },
    ability: {
      type: "text",
      notNull: true,
      check:
        "ability IN ('strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma')",
    },
  });
  pgm.addConstraint(
    "character_saving_throw_proficiencies",
    "character_saving_throw_proficiencies_pkey",
    { primaryKey: ["character_id", "ability"] },
  );

  pgm.createTable("character_skill_proficiencies", {
    character_id: {
      type: "bigint",
      notNull: true,
      references: "characters",
      onDelete: "CASCADE",
    },
    skill: {
      type: "text",
      notNull: true,
      check:
        "skill IN ('acrobatics', 'animal_handling', 'arcana', 'athletics', 'deception', 'history', 'insight', 'intimidation', 'investigation', 'medicine', 'nature', 'perception', 'performance', 'persuasion', 'religion', 'sleight_of_hand', 'stealth', 'survival')",
    },
  });
  pgm.addConstraint(
    "character_skill_proficiencies",
    "character_skill_proficiencies_pkey",
    { primaryKey: ["character_id", "skill"] },
  );

  pgm.createTable("character_armor_trainings", {
    character_id: {
      type: "bigint",
      notNull: true,
      references: "characters",
      onDelete: "CASCADE",
    },
    armor_category: {
      type: "text",
      notNull: true,
      check: "armor_category IN ('light', 'medium', 'heavy', 'shields')",
    },
  });
  pgm.addConstraint("character_armor_trainings", "character_armor_trainings_pkey", {
    primaryKey: ["character_id", "armor_category"],
  });

  pgm.createTable("character_weapon_proficiencies", {
    character_id: {
      type: "bigint",
      notNull: true,
      references: "characters",
      onDelete: "CASCADE",
    },
    proficiency: {
      type: "text",
      notNull: true,
      check: "length(trim(proficiency)) > 0",
    },
  });
  pgm.addConstraint(
    "character_weapon_proficiencies",
    "character_weapon_proficiencies_pkey",
    { primaryKey: ["character_id", "proficiency"] },
  );

  pgm.createTable("character_tool_proficiencies", {
    character_id: {
      type: "bigint",
      notNull: true,
      references: "characters",
      onDelete: "CASCADE",
    },
    tool: {
      type: "text",
      notNull: true,
      check: "length(trim(tool)) > 0",
    },
  });
  pgm.addConstraint("character_tool_proficiencies", "character_tool_proficiencies_pkey", {
    primaryKey: ["character_id", "tool"],
  });

  pgm.createTable("character_languages", {
    character_id: {
      type: "bigint",
      notNull: true,
      references: "characters",
      onDelete: "CASCADE",
    },
    language: {
      type: "text",
      notNull: true,
      check: "length(trim(language)) > 0",
    },
  });
  pgm.addConstraint("character_languages", "character_languages_pkey", {
    primaryKey: ["character_id", "language"],
  });
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  pgm.dropTable("character_languages");
  pgm.dropTable("character_tool_proficiencies");
  pgm.dropTable("character_weapon_proficiencies");
  pgm.dropTable("character_armor_trainings");
  pgm.dropTable("character_skill_proficiencies");
  pgm.dropTable("character_saving_throw_proficiencies");
};
