export const characterSelectQuery = `
  SELECT
    c.id,
    c.ruleset,
    c.name,
    c.species,
    c.character_class AS "characterClass",
    c.level,
    c.background,
    c.subclass,
    c.experience_points AS "experiencePoints",
    c.alignment,
    c.armor_class AS "armorClass",
    c.shield,
    c.current_hit_points AS "currentHitPoints",
    c.maximum_hit_points AS "maximumHitPoints",
    c.temporary_hit_points AS "temporaryHitPoints",
    c.hit_die_type AS "hitDieType",
    c.hit_dice_spent AS "hitDiceSpent",
    c.death_save_successes AS "deathSaveSuccesses",
    c.death_save_failures AS "deathSaveFailures",
    c.heroic_inspiration AS "heroicInspiration",
    c.size,
    c.speed,
    c.copper_pieces AS "copperPieces",
    c.silver_pieces AS "silverPieces",
    c.electrum_pieces AS "electrumPieces",
    c.gold_pieces AS "goldPieces",
    c.platinum_pieces AS "platinumPieces",
    c.appearance,
    c.backstory,
    c.personality_traits AS "personalityTraits",
    c.ideals,
    c.bonds,
    c.flaws,
    c.spellcasting_ability AS "spellcastingAbility",
    c.created_at AS "createdAt",
    c.strength,
    c.dexterity,
    c.constitution,
    c.intelligence,
    c.wisdom,
    c.charisma,
    COALESCE((
      SELECT json_agg(p.ability ORDER BY p.ability)
      FROM character_saving_throw_proficiencies AS p
      WHERE p.character_id = c.id
    ), '[]'::json) AS "savingThrowProficiencies",
    COALESCE((
      SELECT json_agg(p.skill ORDER BY p.skill)
      FROM character_skill_proficiencies AS p
      WHERE p.character_id = c.id
    ), '[]'::json) AS "skillProficiencies",
    COALESCE((
      SELECT json_agg(p.armor_category ORDER BY p.armor_category)
      FROM character_armor_trainings AS p
      WHERE p.character_id = c.id
    ), '[]'::json) AS "armorTraining",
    COALESCE((
      SELECT json_agg(p.proficiency ORDER BY p.proficiency)
      FROM character_weapon_proficiencies AS p
      WHERE p.character_id = c.id
    ), '[]'::json) AS "weaponProficiencies",
    COALESCE((
      SELECT json_agg(p.tool ORDER BY p.tool)
      FROM character_tool_proficiencies AS p
      WHERE p.character_id = c.id
    ), '[]'::json) AS "toolProficiencies",
    COALESCE((
      SELECT json_agg(p.language ORDER BY p.language)
      FROM character_languages AS p
      WHERE p.character_id = c.id
    ), '[]'::json) AS "languages",
    COALESCE((
      SELECT json_agg(json_build_object(
        'id', i.id::text,
        'itemType', i.item_type,
        'name', i.name,
        'quantity', i.quantity,
        'weight', i.weight,
        'valueCopper', i.value_copper,
        'description', i.description,
        'equipped', i.equipped,
        'armorCategory', i.armor_category,
        'armorClassBase', i.armor_class_base,
        'armorClassDexBonus', i.armor_class_dex_bonus,
        'armorClassMaxDexBonus', i.armor_class_max_dex_bonus,
        'requiresAttunement', i.requires_attunement,
        'attuned', i.attuned
      ) ORDER BY i.id)
      FROM character_items AS i
      WHERE i.character_id = c.id
    ), '[]'::json) AS "items",
    COALESCE((
      SELECT json_agg(json_build_object(
        'id', a.id::text,
        'attackType', a.attack_type,
        'name', a.name,
        'attackBonusOrDc', a.attack_bonus_or_dc,
        'damage', a.damage,
        'damageType', a.damage_type,
        'range', a.range,
        'mastery', a.mastery,
        'notes', a.notes
      ) ORDER BY a.id)
      FROM character_attacks AS a
      WHERE a.character_id = c.id
    ), '[]'::json) AS "attacks",
    COALESCE((
      SELECT json_agg(json_build_object(
        'id', f.id::text,
        'featureType', f.feature_type,
        'name', f.name,
        'description', f.description,
        'source', f.source,
        'acquiredAtLevel', f.acquired_at_level
      ) ORDER BY f.id)
      FROM character_features AS f
      WHERE f.character_id = c.id
    ), '[]'::json) AS "features",
    COALESCE((
      SELECT json_agg(json_build_object(
        'id', a.id::text,
        'entryType', a.entry_type,
        'name', a.name,
        'relationship', a.relationship,
        'notes', a.notes
      ) ORDER BY a.id)
      FROM character_allies_organizations AS a
      WHERE a.character_id = c.id
    ), '[]'::json) AS "alliesOrganizations",
    COALESCE((
      SELECT json_agg(json_build_object(
        'id', s.id::text,
        'spellLevel', s.spell_level,
        'totalSlots', s.total_slots,
        'expendedSlots', s.expended_slots
      ) ORDER BY s.spell_level)
      FROM character_spell_slots AS s
      WHERE s.character_id = c.id
    ), '[]'::json) AS "spellSlots",
    COALESCE((
      SELECT json_agg(json_build_object(
        'id', s.id::text,
        'name', s.name,
        'spellLevel', s.spell_level,
        'prepared', s.prepared,
        'source', s.source,
        'notes', s.notes
      ) ORDER BY s.spell_level, s.name)
      FROM character_spells AS s
      WHERE s.character_id = c.id
    ), '[]'::json) AS "spells"
  FROM characters AS c`;
