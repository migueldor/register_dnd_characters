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
    copper_pieces: { type: "integer", notNull: true, default: 0, check: "copper_pieces >= 0" },
    silver_pieces: { type: "integer", notNull: true, default: 0, check: "silver_pieces >= 0" },
    electrum_pieces: { type: "integer", notNull: true, default: 0, check: "electrum_pieces >= 0" },
    gold_pieces: { type: "integer", notNull: true, default: 0, check: "gold_pieces >= 0" },
    platinum_pieces: { type: "integer", notNull: true, default: 0, check: "platinum_pieces >= 0" },
  });

  pgm.createTable("character_items", {
    id: "id",
    character_id: {
      type: "bigint",
      notNull: true,
      references: "characters",
      onDelete: "CASCADE",
    },
    item_type: {
      type: "text",
      notNull: true,
      check: "item_type IN ('equipment', 'treasure', 'magic_item', 'ammunition')",
    },
    name: { type: "text", notNull: true, check: "length(trim(name)) > 0" },
    quantity: { type: "integer", notNull: true, default: 1, check: "quantity > 0" },
    weight: { type: "numeric(8, 2)", check: "weight IS NULL OR weight >= 0" },
    value_copper: { type: "integer", check: "value_copper IS NULL OR value_copper >= 0" },
    description: { type: "text" },
    equipped: { type: "boolean", notNull: true, default: false },
    requires_attunement: { type: "boolean", notNull: true, default: false },
    attuned: { type: "boolean", notNull: true, default: false },
  });
  pgm.addConstraint("character_items", "character_items_attunement_check", {
    check: "(NOT attuned OR requires_attunement) AND (NOT requires_attunement OR item_type = 'magic_item')",
  });
  pgm.createIndex("character_items", "character_id");

  pgm.createTable("character_attacks", {
    id: "id",
    character_id: {
      type: "bigint",
      notNull: true,
      references: "characters",
      onDelete: "CASCADE",
    },
    attack_type: {
      type: "text",
      notNull: true,
      check: "attack_type IN ('weapon', 'cantrip')",
    },
    name: { type: "text", notNull: true, check: "length(trim(name)) > 0" },
    attack_bonus_or_dc: { type: "integer" },
    damage: { type: "text" },
    damage_type: { type: "text" },
    range: { type: "text" },
    mastery: {
      type: "text",
      check: "mastery IS NULL OR mastery IN ('Cleave', 'Graze', 'Nick', 'Push', 'Sap', 'Slow', 'Topple', 'Vex')",
    },
    notes: { type: "text" },
  });
  pgm.createIndex("character_attacks", "character_id");
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  pgm.dropTable("character_attacks");
  pgm.dropTable("character_items");
  pgm.dropColumns("characters", [
    "copper_pieces",
    "silver_pieces",
    "electrum_pieces",
    "gold_pieces",
    "platinum_pieces",
  ]);
};
