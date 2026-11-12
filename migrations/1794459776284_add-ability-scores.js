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
    strength: { type: "integer", notNull: true, default: 10 },
    dexterity: { type: "integer", notNull: true, default: 10 },
    constitution: { type: "integer", notNull: true, default: 10 },
    intelligence: { type: "integer", notNull: true, default: 10 },
    wisdom: { type: "integer", notNull: true, default: 10 },
    charisma: { type: "integer", notNull: true, default: 10 },
  });
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  pgm.dropColumns("characters", [
    "strength",
    "dexterity",
    "constitution",
    "intelligence",
    "wisdom",
    "charisma",
  ]);
};
