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
    armor_class: {
      type: "integer",
      check: "armor_class >= 0",
    },
    shield: {
      type: "boolean",
      notNull: true,
      default: false,
    },
    current_hit_points: {
      type: "integer",
      check: "current_hit_points >= 0",
    },
    maximum_hit_points: {
      type: "integer",
      check: "maximum_hit_points > 0",
    },
    temporary_hit_points: {
      type: "integer",
      notNull: true,
      default: 0,
      check: "temporary_hit_points >= 0",
    },
    hit_die_type: {
      type: "text",
      check: "hit_die_type IN ('d6', 'd8', 'd10', 'd12')",
    },
    hit_dice_spent: {
      type: "integer",
      notNull: true,
      default: 0,
      check: "hit_dice_spent >= 0 AND hit_dice_spent <= level",
    },
    death_save_successes: {
      type: "smallint",
      notNull: true,
      default: 0,
      check: "death_save_successes BETWEEN 0 AND 3",
    },
    death_save_failures: {
      type: "smallint",
      notNull: true,
      default: 0,
      check: "death_save_failures BETWEEN 0 AND 3",
    },
    heroic_inspiration: {
      type: "boolean",
      notNull: true,
      default: false,
    },
    size: {
      type: "text",
      check: "size IN ('Tiny', 'Small', 'Medium', 'Large', 'Huge', 'Gargantuan')",
    },
    speed: {
      type: "integer",
      check: "speed >= 0",
    },
  });

  pgm.addConstraint("characters", "characters_hit_points_check", {
    check:
      "current_hit_points IS NULL OR maximum_hit_points IS NULL OR current_hit_points <= maximum_hit_points",
  });
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  pgm.dropConstraint("characters", "characters_hit_points_check");
  pgm.dropColumns("characters", [
    "armor_class",
    "shield",
    "current_hit_points",
    "maximum_hit_points",
    "temporary_hit_points",
    "hit_die_type",
    "hit_dice_spent",
    "death_save_successes",
    "death_save_failures",
    "heroic_inspiration",
    "size",
    "speed",
  ]);
};
