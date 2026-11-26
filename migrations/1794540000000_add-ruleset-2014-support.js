/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */
export const shorthands = undefined;

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @returns {Promise<void> | void}
 */
export const up = (pgm) => {
  pgm.addColumns("characters", {
    ruleset: {
      type: "text",
      notNull: true,
      default: "2024",
      check: "ruleset IN ('2014', '2024')",
    },
    initiative: { type: "integer" },
  });

  pgm.dropConstraint("character_features", "character_features_feature_type_check");
  pgm.addConstraint("character_features", "character_features_feature_type_check", {
    check: "feature_type IN ('class_feature', 'species_trait', 'feat', 'background_feature', 'other')",
  });
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  pgm.sql("UPDATE character_features SET feature_type = 'other' WHERE feature_type = 'background_feature'");
  pgm.dropConstraint("character_features", "character_features_feature_type_check");
  pgm.addConstraint("character_features", "character_features_feature_type_check", {
    check: "feature_type IN ('class_feature', 'species_trait', 'feat', 'other')",
  });
  pgm.dropColumns("characters", ["ruleset", "initiative"]);
};
