/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */
export const shorthands = undefined;

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @returns {Promise<void> | void}
 */
export const up = (pgm) => {
  pgm.addColumns("character_items", {
    armor_category: { type: "text" },
    armor_class_base: { type: "integer" },
    armor_class_dex_bonus: { type: "boolean" },
    armor_class_max_dex_bonus: { type: "integer" },
  });
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  pgm.dropColumns("character_items", [
    "armor_category",
    "armor_class_base",
    "armor_class_dex_bonus",
    "armor_class_max_dex_bonus",
  ]);
};
