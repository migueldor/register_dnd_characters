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
    background: { type: "text" },
    subclass: { type: "text" },
    experience_points: {
      type: "integer",
      notNull: true,
      default: 0,
      check: "experience_points >= 0",
    },
    alignment: { type: "text" },
  });
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  pgm.dropColumns("characters", [
    "background",
    "subclass",
    "experience_points",
    "alignment",
  ]);
};