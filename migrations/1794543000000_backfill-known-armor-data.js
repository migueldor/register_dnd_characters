/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */
export const shorthands = undefined;

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @returns {Promise<void> | void}
 */
export const up = (pgm) => {
  pgm.sql(`
    UPDATE character_items
    SET
      armor_category = CASE lower(trim(name))
        WHEN 'padded armor' THEN 'light'
        WHEN 'leather armor' THEN 'light'
        WHEN 'studded leather armor' THEN 'light'
        WHEN 'hide armor' THEN 'medium'
        WHEN 'chain shirt' THEN 'medium'
        WHEN 'scale mail' THEN 'medium'
        WHEN 'breastplate' THEN 'medium'
        WHEN 'half plate' THEN 'medium'
        WHEN 'ring mail' THEN 'heavy'
        WHEN 'chain mail' THEN 'heavy'
        WHEN 'splint armor' THEN 'heavy'
        WHEN 'plate armor' THEN 'heavy'
        WHEN 'shield' THEN 'shield'
      END,
      armor_class_base = CASE lower(trim(name))
        WHEN 'padded armor' THEN 11
        WHEN 'leather armor' THEN 11
        WHEN 'studded leather armor' THEN 12
        WHEN 'hide armor' THEN 12
        WHEN 'chain shirt' THEN 13
        WHEN 'scale mail' THEN 14
        WHEN 'breastplate' THEN 14
        WHEN 'half plate' THEN 15
        WHEN 'ring mail' THEN 14
        WHEN 'chain mail' THEN 16
        WHEN 'splint armor' THEN 17
        WHEN 'plate armor' THEN 18
        WHEN 'shield' THEN 2
      END,
      armor_class_dex_bonus = lower(trim(name)) IN (
        'padded armor', 'leather armor', 'studded leather armor',
        'hide armor', 'chain shirt', 'scale mail', 'breastplate', 'half plate'
      ),
      armor_class_max_dex_bonus = CASE
        WHEN lower(trim(name)) IN ('hide armor', 'chain shirt', 'scale mail', 'breastplate', 'half plate') THEN 2
        ELSE NULL
      END
    WHERE item_type = 'equipment'
      AND armor_class_base IS NULL
      AND lower(trim(name)) IN (
        'padded armor', 'leather armor', 'studded leather armor',
        'hide armor', 'chain shirt', 'scale mail', 'breastplate', 'half plate',
        'ring mail', 'chain mail', 'splint armor', 'plate armor', 'shield'
      );
  `);
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
  pgm.sql(`
    UPDATE character_items
    SET armor_category = NULL,
        armor_class_base = NULL,
        armor_class_dex_bonus = NULL,
        armor_class_max_dex_bonus = NULL
    WHERE item_type = 'equipment'
      AND lower(trim(name)) IN (
        'padded armor', 'leather armor', 'studded leather armor',
        'hide armor', 'chain shirt', 'scale mail', 'breastplate', 'half plate',
        'ring mail', 'chain mail', 'splint armor', 'plate armor', 'shield'
      );
  `);
};
