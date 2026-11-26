export type AbilityScores = {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
};

export type HitDieType = "d6" | "d8" | "d10" | "d12";
export type Ruleset = "2014" | "2024";
export type CharacterSize = "Tiny" | "Small" | "Medium" | "Large" | "Huge" | "Gargantuan";
export type AbilityName = keyof AbilityScores;
export type ArmorTraining = "light" | "medium" | "heavy" | "shields";
export type SkillName =
  | "acrobatics"
  | "animal_handling"
  | "arcana"
  | "athletics"
  | "deception"
  | "history"
  | "insight"
  | "intimidation"
  | "investigation"
  | "medicine"
  | "nature"
  | "perception"
  | "performance"
  | "persuasion"
  | "religion"
  | "sleight_of_hand"
  | "stealth"
  | "survival";

export type SkillField = {
  name: SkillName;
  label: string;
  ability: AbilityName;
};
export type ItemType = "equipment" | "treasure" | "magic_item" | "ammunition";
export type AttackType = "weapon" | "cantrip";
export type WeaponMastery =
  | "Cleave"
  | "Graze"
  | "Nick"
  | "Push"
  | "Sap"
  | "Slow"
  | "Topple"
  | "Vex";
export type FeatureType = "class_feature" | "species_trait" | "feat" | "background_feature" | "other";
export type AllyEntryType = "ally" | "organization";
export type SpellcastingAbility = AbilityName;

export type CharacterSpell = {
  id: string;
  name: string;
  spellLevel: number;
  prepared: boolean;
  source: string | null;
  notes: string | null;
};

export type CharacterSpellSlot = {
  id: string;
  spellLevel: number;
  totalSlots: number;
  expendedSlots: number;
};

export type CharacterFeature = {
  id: string;
  featureType: FeatureType;
  name: string;
  description: string | null;
  source: string | null;
  acquiredAtLevel: number | null;
};

export type CharacterAlly = {
  id: string;
  entryType: AllyEntryType;
  name: string;
  relationship: string | null;
  notes: string | null;
};

export type CharacterItem = {
  id: string;
  itemType: ItemType;
  name: string;
  quantity: number;
  weight: number | null;
  valueCopper: number | null;
  description: string | null;
  equipped: boolean;
  armorCategory: "light" | "medium" | "heavy" | "shield" | null;
  armorClassBase: number | null;
  armorClassDexBonus: boolean | null;
  armorClassMaxDexBonus: number | null;
  requiresAttunement: boolean;
  attuned: boolean;
};

export type CharacterAttack = {
  id: string;
  attackType: AttackType;
  name: string;
  attackBonusOrDc: number | null;
  damage: string | null;
  damageType: string | null;
  range: string | null;
  mastery: WeaponMastery | null;
  notes: string | null;
};

export type InventoryWeaponData = {
  weaponCategory: "simple" | "martial" | null;
  weaponRange: "melee" | "ranged" | null;
  damage: string;
  damageType: string;
  range: string;
  properties: string[];
  finesse: boolean;
  mastery: WeaponMastery | null;
};

export type InventoryItemForm = Omit<CharacterItem, "id" | "quantity" | "weight" | "valueCopper" | "description"> & {
  formId: string;
  quantity: string;
  weight: string;
  valueCopper: string;
  description: string;
  weaponData: InventoryWeaponData | null;
};

export type AttackForm = Omit<CharacterAttack, "id" | "attackBonusOrDc" | "damage" | "damageType" | "range" | "notes" | "mastery"> & {
  formId: string;
  attackBonusOrDc: string;
  damage: string;
  damageType: string;
  range: string;
  mastery: WeaponMastery | "";
  notes: string;
};

export type FeatureForm = Omit<CharacterFeature, "id" | "description" | "source" | "acquiredAtLevel"> & {
  formId: string;
  description: string;
  source: string;
  acquiredAtLevel: string;
};

export type AllyForm = Omit<CharacterAlly, "id" | "relationship" | "notes"> & {
  formId: string;
  relationship: string;
  notes: string;
};

export type SpellForm = Omit<CharacterSpell, "id" | "spellLevel" | "source" | "notes"> & {
  formId: string;
  spellLevel: string;
  source: string;
  notes: string;
};

export type SpellSlotForm = Omit<CharacterSpellSlot, "id" | "spellLevel" | "totalSlots" | "expendedSlots"> & {
  formId: string;
  spellLevel: string;
  totalSlots: string;
  expendedSlots: string;
};

export type Character = {
  id: string;
  ruleset: Ruleset;
  name: string;
  species: string;
  characterClass: string;
  level: number;
  background: string | null;
  subclass: string | null;
  experiencePoints: number;
  alignment: string | null;
  armorClass: number | null;
  initiative: number;
  shield: boolean;
  currentHitPoints: number | null;
  maximumHitPoints: number | null;
  temporaryHitPoints: number;
  hitDieType: HitDieType | null;
  hitDiceSpent: number;
  deathSaveSuccesses: number;
  deathSaveFailures: number;
  heroicInspiration: boolean;
  size: CharacterSize | null;
  speed: number | null;
  savingThrowProficiencies: AbilityName[];
  skillProficiencies: SkillName[];
  armorTraining: ArmorTraining[];
  weaponProficiencies: string[];
  toolProficiencies: string[];
  languages: string[];
  copperPieces: number;
  silverPieces: number;
  electrumPieces: number;
  goldPieces: number;
  platinumPieces: number;
  items: CharacterItem[];
  attacks: CharacterAttack[];
  appearance: string | null;
  backstory: string | null;
  personalityTraits: string | null;
  ideals: string | null;
  bonds: string | null;
  flaws: string | null;
  features: CharacterFeature[];
  alliesOrganizations: CharacterAlly[];
  spellcastingAbility: SpellcastingAbility | null;
  spellSlots: CharacterSpellSlot[];
  spells: CharacterSpell[];
  abilityModifiers: Record<AbilityName, number>;
  proficiencyBonus: number;
  savingThrowBonuses: Record<AbilityName, number>;
  skillBonuses: Record<SkillName, number>;
  passivePerception: number;
  spellSaveDc: number | null;
  spellAttackBonus: number | null;
  createdAt: string;
} & AbilityScores;

export type AbilityScoreName = keyof AbilityScores;

export type CharacterFormValues = {
  ruleset: Ruleset;
  name: string;
  species: string;
  characterClass: string;
  level: string;
  background: string;
  subclass: string;
  experiencePoints: string;
  alignment: string;
  armorClass: string;
  shield: boolean;
  currentHitPoints: string;
  maximumHitPoints: string;
  temporaryHitPoints: string;
  hitDieType: HitDieType | "";
  hitDiceSpent: string;
  deathSaveSuccesses: string;
  deathSaveFailures: string;
  heroicInspiration: boolean;
  size: CharacterSize | "";
  speed: string;
  savingThrowProficiencies: AbilityName[];
  skillProficiencies: SkillName[];
  armorTraining: ArmorTraining[];
  weaponProficienciesText: string;
  toolProficienciesText: string;
  languagesText: string;
  copperPieces: string;
  silverPieces: string;
  electrumPieces: string;
  goldPieces: string;
  platinumPieces: string;
  items: InventoryItemForm[];
  attacks: AttackForm[];
  appearance: string;
  backstory: string;
  personalityTraits: string;
  ideals: string;
  bonds: string;
  flaws: string;
  features: FeatureForm[];
  alliesOrganizations: AllyForm[];
  spellcastingAbility: SpellcastingAbility | "";
  spellSlots: SpellSlotForm[];
  spells: SpellForm[];
} & Record<AbilityScoreName, string>;

export type CharacterPayload = Omit<
  Character,
  | "id"
  | "createdAt"
  | "items"
  | "attacks"
  | "features"
  | "alliesOrganizations"
  | "spellSlots"
  | "spells"
  | "abilityModifiers"
  | "proficiencyBonus"
  | "savingThrowBonuses"
  | "skillBonuses"
  | "passivePerception"
  | "spellSaveDc"
  | "spellAttackBonus"
  | "initiative"
> & {
  items: Omit<CharacterItem, "id">[];
  attacks: Omit<CharacterAttack, "id">[];
  features: Omit<CharacterFeature, "id">[];
  alliesOrganizations: Omit<CharacterAlly, "id">[];
  spellSlots: Omit<CharacterSpellSlot, "id">[];
  spells: Omit<CharacterSpell, "id">[];
};

export const hitDieTypes: HitDieType[] = ["d6", "d8", "d10", "d12"];
export const characterSizes: CharacterSize[] = [
  "Tiny",
  "Small",
  "Medium",
  "Large",
  "Huge",
  "Gargantuan",
];
export const characterSizeLabels: Record<CharacterSize, string> = {
  Tiny: "Diminuto",
  Small: "Pequeño",
  Medium: "Mediano",
  Large: "Grande",
  Huge: "Enorme",
  Gargantuan: "Gargantuesco",
};

export const abilityScoreFields: {
  name: AbilityScoreName;
  label: string;
}[] = [
  { name: "strength", label: "Fuerza" },
  { name: "dexterity", label: "Destreza" },
  { name: "constitution", label: "Constitución" },
  { name: "intelligence", label: "Inteligencia" },
  { name: "wisdom", label: "Sabiduría" },
  { name: "charisma", label: "Carisma" },
];

export const savingThrowFields: { name: AbilityName; label: string }[] =
  abilityScoreFields;

export const skillFields: SkillField[] = [
  { name: "acrobatics", label: "Acrobacias", ability: "dexterity" },
  { name: "animal_handling", label: "Trato con animales", ability: "wisdom" },
  { name: "arcana", label: "Conocimiento arcano", ability: "intelligence" },
  { name: "athletics", label: "Atletismo", ability: "strength" },
  { name: "deception", label: "Engaño", ability: "charisma" },
  { name: "history", label: "Historia", ability: "intelligence" },
  { name: "insight", label: "Perspicacia", ability: "wisdom" },
  { name: "intimidation", label: "Intimidación", ability: "charisma" },
  { name: "investigation", label: "Investigación", ability: "intelligence" },
  { name: "medicine", label: "Medicina", ability: "wisdom" },
  { name: "nature", label: "Naturaleza", ability: "intelligence" },
  { name: "perception", label: "Percepción", ability: "wisdom" },
  { name: "performance", label: "Interpretación", ability: "charisma" },
  { name: "persuasion", label: "Persuasión", ability: "charisma" },
  { name: "religion", label: "Religión", ability: "intelligence" },
  { name: "sleight_of_hand", label: "Juego de manos", ability: "dexterity" },
  { name: "stealth", label: "Sigilo", ability: "dexterity" },
  { name: "survival", label: "Supervivencia", ability: "wisdom" },
];

export const armorTrainingFields: { name: ArmorTraining; label: string }[] = [
  { name: "light", label: "Armaduras ligeras" },
  { name: "medium", label: "Armaduras medias" },
  { name: "heavy", label: "Armaduras pesadas" },
  { name: "shields", label: "Escudos" },
];

export const itemTypeFields: { name: ItemType; label: string }[] = [
  { name: "equipment", label: "Equipamiento" },
  { name: "treasure", label: "Tesoro" },
  { name: "magic_item", label: "Objeto mágico" },
  { name: "ammunition", label: "Munición" },
];

export const weaponMasteryOptions: WeaponMastery[] = [
  "Cleave",
  "Graze",
  "Nick",
  "Push",
  "Sap",
  "Slow",
  "Topple",
  "Vex",
];
export const weaponMasteryLabels: Record<WeaponMastery, string> = {
  Cleave: "Hender",
  Graze: "Rozar",
  Nick: "Mellar",
  Push: "Empujar",
  Sap: "Debilitar",
  Slow: "Ralentizar",
  Topple: "Derribar",
  Vex: "Molestar",
};

export function createEmptyItemForm(): InventoryItemForm {
  return {
    formId: crypto.randomUUID(),
    itemType: "equipment",
    name: "",
    quantity: "1",
    weight: "",
    valueCopper: "",
    description: "",
    equipped: false,
    weaponData: null,
    armorCategory: null,
    armorClassBase: null,
    armorClassDexBonus: null,
    armorClassMaxDexBonus: null,
    requiresAttunement: false,
    attuned: false,
  };
}

export function createEmptyAttackForm(): AttackForm {
  return {
    formId: crypto.randomUUID(),
    attackType: "weapon",
    name: "",
    attackBonusOrDc: "",
    damage: "",
    damageType: "",
    range: "",
    mastery: "",
    notes: "",
  };
}

export function createEmptyFeatureForm(): FeatureForm {
  return { formId: crypto.randomUUID(), featureType: "class_feature", name: "", description: "", source: "", acquiredAtLevel: "" };
}

export function createEmptyAllyForm(): AllyForm {
  return { formId: crypto.randomUUID(), entryType: "ally", name: "", relationship: "", notes: "" };
}

export function createEmptySpellForm(): SpellForm {
  return { formId: crypto.randomUUID(), name: "", spellLevel: "0", prepared: false, source: "", notes: "" };
}

export function createEmptySpellSlotForm(): SpellSlotForm {
  return { formId: crypto.randomUUID(), spellLevel: "1", totalSlots: "1", expendedSlots: "0" };
}

function parseTextList(value: string): string[] {
  const uniqueValues = new Map<string, string>();

  for (const item of value.split("\n").map((entry) => entry.trim())) {
    if (item) {
      uniqueValues.set(item.toLocaleLowerCase(), item);
    }
  }

  return [...uniqueValues.values()];
}

export const emptyCharacterForm: CharacterFormValues = {
  ruleset: "2024",
  name: "",
  species: "",
  characterClass: "",
  level: "1",
  background: "",
  subclass: "",
  experiencePoints: "0",
  alignment: "",
  armorClass: "",
  shield: false,
  currentHitPoints: "",
  maximumHitPoints: "",
  temporaryHitPoints: "0",
  hitDieType: "",
  hitDiceSpent: "0",
  deathSaveSuccesses: "0",
  deathSaveFailures: "0",
  heroicInspiration: false,
  size: "",
  speed: "",
  savingThrowProficiencies: [],
  skillProficiencies: [],
  armorTraining: [],
  weaponProficienciesText: "",
  toolProficienciesText: "",
  languagesText: "",
  copperPieces: "0",
  silverPieces: "0",
  electrumPieces: "0",
  goldPieces: "0",
  platinumPieces: "0",
  items: [],
  attacks: [],
  appearance: "",
  backstory: "",
  personalityTraits: "",
  ideals: "",
  bonds: "",
  flaws: "",
  features: [],
  alliesOrganizations: [],
  spellcastingAbility: "",
  spellSlots: [],
  spells: [],
  strength: "10",
  dexterity: "10",
  constitution: "10",
  intelligence: "10",
  wisdom: "10",
  charisma: "10",
};

export function characterToForm(character: Character): CharacterFormValues {
  return {
    ruleset: character.ruleset,
    name: character.name,
    species: character.species,
    characterClass: character.characterClass,
    level: String(character.level),
    background: character.background ?? "",
    subclass: character.subclass ?? "",
    experiencePoints: String(character.experiencePoints),
    alignment: character.alignment ?? "",
    armorClass: character.armorClass === null ? "" : String(character.armorClass),
    shield: character.shield,
    currentHitPoints:
      character.currentHitPoints === null ? "" : String(character.currentHitPoints),
    maximumHitPoints:
      character.maximumHitPoints === null ? "" : String(character.maximumHitPoints),
    temporaryHitPoints: String(character.temporaryHitPoints),
    hitDieType: character.hitDieType ?? "",
    hitDiceSpent: String(character.hitDiceSpent),
    deathSaveSuccesses: String(character.deathSaveSuccesses),
    deathSaveFailures: String(character.deathSaveFailures),
    heroicInspiration: character.heroicInspiration,
    size: character.size ?? "",
    speed: character.speed === null ? "" : String(character.speed),
    savingThrowProficiencies: character.savingThrowProficiencies,
    skillProficiencies: character.skillProficiencies,
    armorTraining: character.armorTraining,
    weaponProficienciesText: character.weaponProficiencies.join("\n"),
    toolProficienciesText: character.toolProficiencies.join("\n"),
    languagesText: character.languages.join("\n"),
    copperPieces: String(character.copperPieces),
    silverPieces: String(character.silverPieces),
    electrumPieces: String(character.electrumPieces),
    goldPieces: String(character.goldPieces),
    platinumPieces: String(character.platinumPieces),
    items: character.items.map((item) => ({
      formId: crypto.randomUUID(),
      itemType: item.itemType,
      name: item.name,
      quantity: String(item.quantity),
      weight: item.weight === null ? "" : String(item.weight),
      valueCopper: item.valueCopper === null ? "" : String(item.valueCopper),
      description: item.description ?? "",
      equipped: item.equipped,
      weaponData: null,
      armorCategory: item.armorCategory,
      armorClassBase: item.armorClassBase,
      armorClassDexBonus: item.armorClassDexBonus,
      armorClassMaxDexBonus: item.armorClassMaxDexBonus,
      requiresAttunement: item.requiresAttunement,
      attuned: item.attuned,
    })),
    attacks: character.attacks.map((attack) => ({
      formId: crypto.randomUUID(),
      attackType: attack.attackType,
      name: attack.name,
      attackBonusOrDc:
        attack.attackBonusOrDc === null ? "" : String(attack.attackBonusOrDc),
      damage: attack.damage ?? "",
      damageType: attack.damageType ?? "",
      range: attack.range ?? "",
      mastery: attack.mastery ?? "",
      notes: attack.notes ?? "",
    })),
    appearance: character.appearance ?? "",
    backstory: character.backstory ?? "",
    personalityTraits: character.personalityTraits ?? "",
    ideals: character.ideals ?? "",
    bonds: character.bonds ?? "",
    flaws: character.flaws ?? "",
    features: character.features.map((feature) => ({ ...feature, formId: crypto.randomUUID(), description: feature.description ?? "", source: feature.source ?? "", acquiredAtLevel: feature.acquiredAtLevel === null ? "" : String(feature.acquiredAtLevel) })),
    alliesOrganizations: character.alliesOrganizations.map((entry) => ({ ...entry, formId: crypto.randomUUID(), relationship: entry.relationship ?? "", notes: entry.notes ?? "" })),
    spellcastingAbility: character.spellcastingAbility ?? "",
    spellSlots: character.spellSlots.map((slot) => ({ ...slot, formId: crypto.randomUUID(), spellLevel: String(slot.spellLevel), totalSlots: String(slot.totalSlots), expendedSlots: String(slot.expendedSlots) })),
    spells: character.spells.map((spell) => ({ ...spell, formId: crypto.randomUUID(), spellLevel: String(spell.spellLevel), source: spell.source ?? "", notes: spell.notes ?? "" })),
    strength: String(character.strength),
    dexterity: String(character.dexterity),
    constitution: String(character.constitution),
    intelligence: String(character.intelligence),
    wisdom: String(character.wisdom),
    charisma: String(character.charisma),
  };
}

export function characterFormToPayload(
  form: CharacterFormValues,
): CharacterPayload {
  return {
    ruleset: form.ruleset,
    name: form.name.trim(),
    species: form.species.trim(),
    characterClass: form.characterClass.trim(),
    level: Number(form.level),
    background: form.background.trim(),
    subclass: form.subclass.trim() || null,
    experiencePoints: Number(form.experiencePoints),
    alignment: form.alignment.trim() || null,
    armorClass: form.armorClass === "" ? null : Number(form.armorClass),
    shield: form.shield,
    currentHitPoints:
      form.currentHitPoints === "" ? null : Number(form.currentHitPoints),
    maximumHitPoints:
      form.maximumHitPoints === "" ? null : Number(form.maximumHitPoints),
    temporaryHitPoints: Number(form.temporaryHitPoints),
    hitDieType: form.hitDieType || null,
    hitDiceSpent: Number(form.hitDiceSpent),
    deathSaveSuccesses: Number(form.deathSaveSuccesses),
    deathSaveFailures: Number(form.deathSaveFailures),
    heroicInspiration: form.heroicInspiration,
    size: form.size || null,
    speed: form.speed === "" ? null : Number(form.speed),
    savingThrowProficiencies: form.savingThrowProficiencies,
    skillProficiencies: form.skillProficiencies,
    armorTraining: form.armorTraining,
    weaponProficiencies: parseTextList(form.weaponProficienciesText),
    toolProficiencies: parseTextList(form.toolProficienciesText),
    languages: parseTextList(form.languagesText),
    copperPieces: Number(form.copperPieces),
    silverPieces: Number(form.silverPieces),
    electrumPieces: Number(form.electrumPieces),
    goldPieces: Number(form.goldPieces),
    platinumPieces: Number(form.platinumPieces),
    items: form.items.map((item) => ({
      itemType: item.itemType,
      name: item.name.trim(),
      quantity: Number(item.quantity),
      weight: item.weight === "" ? null : Number(item.weight),
      valueCopper: item.valueCopper === "" ? null : Number(item.valueCopper),
      description: item.description.trim() || null,
      equipped: item.equipped,
      armorCategory: item.armorCategory,
      armorClassBase: item.armorClassBase,
      armorClassDexBonus: item.armorClassDexBonus,
      armorClassMaxDexBonus: item.armorClassMaxDexBonus,
      requiresAttunement: item.requiresAttunement,
      attuned: item.attuned,
    })),
    attacks: form.attacks.map((attack) => ({
      attackType: attack.attackType,
      name: attack.name.trim(),
      attackBonusOrDc:
        attack.attackBonusOrDc === "" ? null : Number(attack.attackBonusOrDc),
      damage: attack.damage.trim() || null,
      damageType: attack.damageType.trim() || null,
      range: attack.range.trim() || null,
      mastery: form.ruleset === "2014" ? null : attack.mastery || null,
      notes: attack.notes.trim() || null,
    })),
    appearance: form.appearance.trim() || null,
    backstory: form.backstory.trim() || null,
    personalityTraits: form.personalityTraits.trim() || null,
    ideals: form.ideals.trim() || null,
    bonds: form.bonds.trim() || null,
    flaws: form.flaws.trim() || null,
    features: form.features.map(({ formId: _formId, ...feature }) => ({
      ...feature,
      name: feature.name.trim(),
      description: feature.description.trim() || null,
      source: feature.source.trim() || null,
      acquiredAtLevel: feature.acquiredAtLevel === "" ? null : Number(feature.acquiredAtLevel),
    })),
    alliesOrganizations: form.alliesOrganizations.map(({ formId: _formId, ...entry }) => ({
      ...entry,
      name: entry.name.trim(),
      relationship: entry.relationship.trim() || null,
      notes: entry.notes.trim() || null,
    })),
    spellcastingAbility: form.spellcastingAbility || null,
    spellSlots: form.spellSlots.map(({ formId: _formId, ...slot }) => ({ spellLevel: Number(slot.spellLevel), totalSlots: Number(slot.totalSlots), expendedSlots: Number(slot.expendedSlots) })),
    spells: form.spells.map(({ formId: _formId, ...spell }) => ({ name: spell.name.trim(), spellLevel: Number(spell.spellLevel), prepared: spell.prepared, source: spell.source.trim() || null, notes: spell.notes.trim() || null })),
    strength: Number(form.strength),
    dexterity: Number(form.dexterity),
    constitution: Number(form.constitution),
    intelligence: Number(form.intelligence),
    wisdom: Number(form.wisdom),
    charisma: Number(form.charisma),
  };
}
