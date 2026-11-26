import type { AbilityName, Character, CharacterItem, SkillName } from "../schemas/character.js";

const abilityNames: AbilityName[] = [
  "strength", "dexterity", "constitution", "intelligence", "wisdom", "charisma",
];

const skillAbilities: Record<SkillName, AbilityName> = {
  acrobatics: "dexterity",
  animal_handling: "wisdom",
  arcana: "intelligence",
  athletics: "strength",
  deception: "charisma",
  history: "intelligence",
  insight: "wisdom",
  intimidation: "charisma",
  investigation: "intelligence",
  medicine: "wisdom",
  nature: "intelligence",
  perception: "wisdom",
  performance: "charisma",
  persuasion: "charisma",
  religion: "intelligence",
  sleight_of_hand: "dexterity",
  stealth: "dexterity",
  survival: "wisdom",
};

export type CharacterDerivedValues = Pick<
  Character,
  | "abilityModifiers"
  | "proficiencyBonus"
  | "savingThrowBonuses"
  | "skillBonuses"
  | "initiative"
  | "passivePerception"
  | "spellSaveDc"
  | "spellAttackBonus"
>;

type CharacterCalculationInput = Pick<
  Character,
  | AbilityName
  | "level"
  | "savingThrowProficiencies"
  | "skillProficiencies"
  | "spellcastingAbility"
>;

export function calculateCharacterValues(
  character: CharacterCalculationInput,
): CharacterDerivedValues {
  const abilityModifiers = Object.fromEntries(
    abilityNames.map((ability) => [
      ability,
      Math.floor((character[ability] - 10) / 2),
    ]),
  ) as Record<AbilityName, number>;

  const proficiencyBonus = Math.min(
    6,
    Math.floor((character.level - 1) / 4) + 2,
  );

  const savingThrowBonuses = Object.fromEntries(
    abilityNames.map((ability) => [
      ability,
      abilityModifiers[ability] +
        (character.savingThrowProficiencies.includes(ability) ? proficiencyBonus : 0),
    ]),
  ) as Record<AbilityName, number>;

  const skillBonuses = Object.fromEntries(
    Object.entries(skillAbilities).map(([skill, ability]) => [
      skill,
      abilityModifiers[ability] +
        (character.skillProficiencies.includes(skill as SkillName) ? proficiencyBonus : 0),
    ]),
  ) as Record<SkillName, number>;

  const spellcastingModifier = character.spellcastingAbility
    ? abilityModifiers[character.spellcastingAbility]
    : null;

  return {
    abilityModifiers,
    initiative: abilityModifiers.dexterity,
    proficiencyBonus,
    savingThrowBonuses,
    skillBonuses,
    passivePerception: 10 + skillBonuses.perception,
    spellSaveDc:
      spellcastingModifier === null
        ? null
        : 8 + proficiencyBonus + spellcastingModifier,
    spellAttackBonus:
      spellcastingModifier === null
        ? null
        : proficiencyBonus + spellcastingModifier,
  };
}

export function calculateEquippedArmorClass(character: {
  dexterity: number;
  shield: boolean;
  items: CharacterItem[];
}): number | null {
  const armor = character.items.filter((item) =>
    item.equipped &&
    (item.armorCategory === "light" || item.armorCategory === "medium" || item.armorCategory === "heavy") &&
    item.armorClassBase !== null,
  );
  if (armor.length > 1) return null;

  const shields = character.items.filter((item) => item.equipped && item.armorCategory === "shield");
  const hasShield = character.shield || shields.length > 0;
  if (armor.length === 0 && !hasShield) return null;

  const dexterityModifier = Math.floor((character.dexterity - 10) / 2);
  const shieldBonus = hasShield
    ? Math.max(2, ...shields.map((item) => item.armorClassBase ?? 2))
    : 0;
  const wornArmor = armor[0];
  if (!wornArmor) return 10 + dexterityModifier + shieldBonus;

  const dexterityBonus = wornArmor.armorClassDexBonus
    ? Math.min(dexterityModifier, wornArmor.armorClassMaxDexBonus ?? Number.POSITIVE_INFINITY)
    : 0;
  return wornArmor.armorClassBase! + dexterityBonus + shieldBonus;
}
