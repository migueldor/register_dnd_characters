import { z } from "zod";

export const abilityScoresSchema = z.strictObject({
  strength: z.number().int().positive(),
  dexterity: z.number().int().positive(),
  constitution: z.number().int().positive(),
  intelligence: z.number().int().positive(),
  wisdom: z.number().int().positive(),
  charisma: z.number().int().positive(),
});

const sizeSchema = z.enum([
  "Tiny",
  "Small",
  "Medium",
  "Large",
  "Huge",
  "Gargantuan",
]);
const rulesetSchema = z.enum(["2014", "2024"]);

const hitDieTypeSchema = z.enum(["d6", "d8", "d10", "d12"]);
const savingThrowProficiencySchema = z.enum([
  "strength",
  "dexterity",
  "constitution",
  "intelligence",
  "wisdom",
  "charisma",
]);
const skillProficiencySchema = z.enum([
  "acrobatics",
  "animal_handling",
  "arcana",
  "athletics",
  "deception",
  "history",
  "insight",
  "intimidation",
  "investigation",
  "medicine",
  "nature",
  "perception",
  "performance",
  "persuasion",
  "religion",
  "sleight_of_hand",
  "stealth",
  "survival",
]);
const armorTrainingSchema = z.enum(["light", "medium", "heavy", "shields"]);
const itemTypeSchema = z.enum(["equipment", "treasure", "magic_item", "ammunition"]);
const armorCategorySchema = z.enum(["light", "medium", "heavy", "shield"]);
const attackTypeSchema = z.enum(["weapon", "cantrip"]);
const weaponMasterySchema = z.enum([
  "Cleave",
  "Graze",
  "Nick",
  "Push",
  "Sap",
  "Slow",
  "Topple",
  "Vex",
]);
const featureTypeSchema = z.enum([
  "class_feature",
  "species_trait",
  "feat",
  "background_feature",
  "other",
]);
const allyTypeSchema = z.enum(["ally", "organization"]);
const spellcastingAbilitySchema = z.enum([
  "strength", "dexterity", "constitution", "intelligence", "wisdom", "charisma",
]);

const characterSpellInputSchema = z.strictObject({
  name: z.string().trim().min(1),
  spellLevel: z.number().int().min(0).max(9),
  prepared: z.boolean().default(false),
  source: z.string().trim().nullable().optional(),
  notes: z.string().trim().nullable().optional(),
});

const characterSpellSlotInputSchema = z.strictObject({
  spellLevel: z.number().int().min(1).max(9),
  totalSlots: z.number().int().nonnegative(),
  expendedSlots: z.number().int().nonnegative().default(0),
}).refine((slots) => slots.expendedSlots <= slots.totalSlots, {
  message: "Expended slots cannot exceed total slots.",
  path: ["expendedSlots"],
});
const characterSpellSlotsSchema = z.array(characterSpellSlotInputSchema)
  .refine((slots) => new Set(slots.map((slot) => slot.spellLevel)).size === slots.length, {
    message: "Only one spell slot entry is allowed per spell level.",
  });

const characterItemInputSchema = z
  .strictObject({
    itemType: itemTypeSchema,
    name: z.string().trim().min(1),
    quantity: z.number().int().positive().default(1),
    weight: z.number().nonnegative().nullable().optional(),
    valueCopper: z.number().int().nonnegative().nullable().optional(),
    description: z.string().trim().nullable().optional(),
    equipped: z.boolean().default(false),
    armorCategory: armorCategorySchema.nullable().optional(),
    armorClassBase: z.number().int().positive().nullable().optional(),
    armorClassDexBonus: z.boolean().nullable().optional(),
    armorClassMaxDexBonus: z.number().int().nonnegative().nullable().optional(),
    requiresAttunement: z.boolean().default(false),
    attuned: z.boolean().default(false),
  })
  .refine(
    (item) =>
      (!item.attuned || item.requiresAttunement) &&
      (!item.requiresAttunement || item.itemType === "magic_item"),
    {
      message: "Only magic items that require attunement can be marked attuned.",
      path: ["attuned"],
    },
  );

const characterAttackInputSchema = z
  .strictObject({
    attackType: attackTypeSchema,
    name: z.string().trim().min(1),
    attackBonusOrDc: z.number().int().nullable().optional(),
    damage: z.string().trim().min(1).nullable().optional(),
    damageType: z.string().trim().min(1).nullable().optional(),
    range: z.string().trim().min(1).nullable().optional(),
    mastery: weaponMasterySchema.nullable().optional(),
    notes: z.string().trim().nullable().optional(),
  })
  .refine((attack) => attack.attackType === "weapon" || !attack.mastery, {
    message: "Only weapon attacks can have a mastery property.",
    path: ["mastery"],
  });

const characterFeatureInputSchema = z.strictObject({
  featureType: featureTypeSchema,
  name: z.string().trim().min(1),
  description: z.string().trim().nullable().optional(),
  source: z.string().trim().nullable().optional(),
  acquiredAtLevel: z.number().int().positive().nullable().optional(),
});

const characterAllyInputSchema = z.strictObject({
  entryType: allyTypeSchema,
  name: z.string().trim().min(1),
  relationship: z.string().trim().nullable().optional(),
  notes: z.string().trim().nullable().optional(),
});

const characterItemsSchema = z
  .array(characterItemInputSchema)
  .refine((items) => items.filter((item) => item.attuned).length <= 3, {
    message: "A character can be attuned to no more than three magic items.",
  });

function uniqueTextListSchema() {
  return z
    .array(z.string().trim().min(1))
    .refine(
      (items) =>
        new Set(items.map((item) => item.toLocaleLowerCase())).size ===
        items.length,
      { message: "Entries must be unique." },
    );
}

const characterFieldsSchema = z
  .strictObject({
    ruleset: rulesetSchema.default("2024"),
    name: z.string().trim().min(1),
    species: z.string().trim().min(1),
    characterClass: z.string().trim().min(1),
    level: z.number().int().positive(),
    background: z.string().trim().min(1),
    subclass: z.string().trim().min(1).nullable().optional(),
    experiencePoints: z.number().int().nonnegative().default(0),
    alignment: z.string().trim().min(1).nullable().optional(),
    copperPieces: z.number().int().nonnegative().default(0),
    silverPieces: z.number().int().nonnegative().default(0),
    electrumPieces: z.number().int().nonnegative().default(0),
    goldPieces: z.number().int().nonnegative().default(0),
    platinumPieces: z.number().int().nonnegative().default(0),
    armorClass: z.number().int().positive().nullable().optional(),
    shield: z.boolean().default(false),
    currentHitPoints: z.number().int().nonnegative().nullable().optional(),
    maximumHitPoints: z.number().int().positive().nullable().optional(),
    temporaryHitPoints: z.number().int().nonnegative().default(0),
    hitDieType: hitDieTypeSchema.nullable().optional(),
    hitDiceSpent: z.number().int().nonnegative().default(0),
    deathSaveSuccesses: z.number().int().min(0).max(3).default(0),
    deathSaveFailures: z.number().int().min(0).max(3).default(0),
    heroicInspiration: z.boolean().default(false),
    size: sizeSchema.nullable().optional(),
    speed: z.number().int().nonnegative().nullable().optional(),
  })
  .extend(abilityScoresSchema.shape);

const proficiencyFieldsSchema = z.strictObject({
  savingThrowProficiencies: z.array(savingThrowProficiencySchema).default([]),
  skillProficiencies: z.array(skillProficiencySchema).default([]),
  armorTraining: z.array(armorTrainingSchema).default([]),
  weaponProficiencies: uniqueTextListSchema().default([]),
  toolProficiencies: uniqueTextListSchema().default([]),
  languages: uniqueTextListSchema().default([]),
  items: characterItemsSchema.default([]),
  attacks: z.array(characterAttackInputSchema).default([]),
});

const storyFieldsSchema = z.strictObject({
  appearance: z.string().trim().nullable().optional(),
  backstory: z.string().trim().nullable().optional(),
  personalityTraits: z.string().trim().nullable().optional(),
  ideals: z.string().trim().nullable().optional(),
  bonds: z.string().trim().nullable().optional(),
  flaws: z.string().trim().nullable().optional(),
  features: z.array(characterFeatureInputSchema).default([]),
  alliesOrganizations: z.array(characterAllyInputSchema).default([]),
});

const spellcastingFieldsSchema = z.strictObject({
  spellcastingAbility: spellcastingAbilitySchema.nullable().optional(),
  spellSlots: characterSpellSlotsSchema.default([]),
  spells: z.array(characterSpellInputSchema).default([]),
});

const characterInputSchema = characterFieldsSchema
  .extend(proficiencyFieldsSchema.shape)
  .extend(storyFieldsSchema.shape)
  .extend(spellcastingFieldsSchema.shape);

function reject2014WeaponMastery(
  character: {
    ruleset?: "2014" | "2024" | undefined;
    attacks?: { mastery?: string | null | undefined }[] | undefined;
  },
  context: z.RefinementCtx,
) {
  if (character.ruleset === "2014" && character.attacks?.some((attack) => attack.mastery)) {
    context.addIssue({
      code: "custom",
      message: "Weapon mastery is only available with the 2024 ruleset.",
      path: ["attacks"],
    });
  }
}

export const createCharacterSchema = characterInputSchema.superRefine((character, context) => {
  reject2014WeaponMastery(character, context);
});

export const updateCharacterSchema = characterInputSchema
  .partial()
  .extend({
    background: z.string().trim().min(1).nullable().optional(),
    subclass: z.string().trim().min(1).nullable().optional(),
    alignment: z.string().trim().min(1).nullable().optional(),
    copperPieces: z.number().int().nonnegative().optional(),
    silverPieces: z.number().int().nonnegative().optional(),
    electrumPieces: z.number().int().nonnegative().optional(),
    goldPieces: z.number().int().nonnegative().optional(),
    platinumPieces: z.number().int().nonnegative().optional(),
    experiencePoints: z.number().int().nonnegative().optional(),
    shield: z.boolean().optional(),
    temporaryHitPoints: z.number().int().nonnegative().optional(),
    hitDiceSpent: z.number().int().nonnegative().optional(),
    deathSaveSuccesses: z.number().int().min(0).max(3).optional(),
    deathSaveFailures: z.number().int().min(0).max(3).optional(),
    heroicInspiration: z.boolean().optional(),
    savingThrowProficiencies: z.array(savingThrowProficiencySchema).optional(),
    skillProficiencies: z.array(skillProficiencySchema).optional(),
    armorTraining: z.array(armorTrainingSchema).optional(),
    weaponProficiencies: uniqueTextListSchema().optional(),
    toolProficiencies: uniqueTextListSchema().optional(),
    languages: uniqueTextListSchema().optional(),
    items: characterItemsSchema.optional(),
    attacks: z.array(characterAttackInputSchema).optional(),
    features: z.array(characterFeatureInputSchema).optional(),
    alliesOrganizations: z.array(characterAllyInputSchema).optional(),
    spellcastingAbility: spellcastingAbilitySchema.nullable().optional(),
    spellSlots: characterSpellSlotsSchema.optional(),
    spells: z.array(characterSpellInputSchema).optional(),
  })
  .superRefine((data, context) => {
    reject2014WeaponMastery(data, context);
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });

export const characterIdSchema = z
  .string()
  .regex(/^[1-9]\d*$/, "ID must be a positive integer.")
  .refine(
    (id) => {
      try {
        return BigInt(id) <= 9_223_372_036_854_775_807n;
      } catch {
        return false;
      }
    },
    { message: "ID is too large." },
  );

const characterItemResponseSchema = z.strictObject({
  id: characterIdSchema,
  itemType: itemTypeSchema,
  name: z.string(),
  quantity: z.number().int().positive(),
  weight: z.number().nonnegative().nullable(),
  valueCopper: z.number().int().nonnegative().nullable(),
  description: z.string().nullable(),
  equipped: z.boolean(),
  armorCategory: armorCategorySchema.nullable(),
  armorClassBase: z.number().int().positive().nullable(),
  armorClassDexBonus: z.boolean().nullable(),
  armorClassMaxDexBonus: z.number().int().nonnegative().nullable(),
  requiresAttunement: z.boolean(),
  attuned: z.boolean(),
});

const characterAttackResponseSchema = z.strictObject({
  id: characterIdSchema,
  attackType: attackTypeSchema,
  name: z.string(),
  attackBonusOrDc: z.number().int().nullable(),
  damage: z.string().nullable(),
  damageType: z.string().nullable(),
  range: z.string().nullable(),
  mastery: weaponMasterySchema.nullable(),
  notes: z.string().nullable(),
});

const characterFeatureResponseSchema = z.strictObject({
  id: characterIdSchema,
  featureType: featureTypeSchema,
  name: z.string(),
  description: z.string().nullable(),
  source: z.string().nullable(),
  acquiredAtLevel: z.number().int().positive().nullable(),
});

const characterAllyResponseSchema = z.strictObject({
  id: characterIdSchema,
  entryType: allyTypeSchema,
  name: z.string(),
  relationship: z.string().nullable(),
  notes: z.string().nullable(),
});

const characterSpellResponseSchema = z.strictObject({
  id: characterIdSchema,
  name: z.string(),
  spellLevel: z.number().int().min(0).max(9),
  prepared: z.boolean(),
  source: z.string().nullable(),
  notes: z.string().nullable(),
});

const characterSpellSlotResponseSchema = z.strictObject({
  id: characterIdSchema,
  spellLevel: z.number().int().min(1).max(9),
  totalSlots: z.number().int().nonnegative(),
  expendedSlots: z.number().int().nonnegative(),
});

const abilityModifiersResponseSchema = z.strictObject({
  strength: z.number().int(),
  dexterity: z.number().int(),
  constitution: z.number().int(),
  intelligence: z.number().int(),
  wisdom: z.number().int(),
  charisma: z.number().int(),
});

const savingThrowBonusesResponseSchema = abilityModifiersResponseSchema;
const skillBonusesResponseSchema = z.strictObject({
  acrobatics: z.number().int(),
  animal_handling: z.number().int(),
  arcana: z.number().int(),
  athletics: z.number().int(),
  deception: z.number().int(),
  history: z.number().int(),
  insight: z.number().int(),
  intimidation: z.number().int(),
  investigation: z.number().int(),
  medicine: z.number().int(),
  nature: z.number().int(),
  perception: z.number().int(),
  performance: z.number().int(),
  persuasion: z.number().int(),
  religion: z.number().int(),
  sleight_of_hand: z.number().int(),
  stealth: z.number().int(),
  survival: z.number().int(),
});

export const characterSchema = characterInputSchema.extend({
  id: characterIdSchema,
  ruleset: rulesetSchema,
  createdAt: z.iso.datetime(),
  background: z.string().nullable(),
  subclass: z.string().nullable(),
  alignment: z.string().nullable(),
  armorClass: z.number().int().positive().nullable(),
  initiative: z.number().int(),
  shield: z.boolean(),
  currentHitPoints: z.number().int().nonnegative().nullable(),
  maximumHitPoints: z.number().int().positive().nullable(),
  temporaryHitPoints: z.number().int().nonnegative(),
  hitDieType: hitDieTypeSchema.nullable(),
  hitDiceSpent: z.number().int().nonnegative(),
  deathSaveSuccesses: z.number().int().min(0).max(3),
  deathSaveFailures: z.number().int().min(0).max(3),
  heroicInspiration: z.boolean(),
  size: sizeSchema.nullable(),
  speed: z.number().int().nonnegative().nullable(),
  savingThrowProficiencies: z.array(savingThrowProficiencySchema),
  skillProficiencies: z.array(skillProficiencySchema),
  armorTraining: z.array(armorTrainingSchema),
  weaponProficiencies: uniqueTextListSchema(),
  toolProficiencies: uniqueTextListSchema(),
  languages: uniqueTextListSchema(),
  copperPieces: z.number().int().nonnegative(),
  silverPieces: z.number().int().nonnegative(),
  electrumPieces: z.number().int().nonnegative(),
  goldPieces: z.number().int().nonnegative(),
  platinumPieces: z.number().int().nonnegative(),
  items: z.array(characterItemResponseSchema),
  attacks: z.array(characterAttackResponseSchema),
  appearance: z.string().nullable(),
  backstory: z.string().nullable(),
  personalityTraits: z.string().nullable(),
  ideals: z.string().nullable(),
  bonds: z.string().nullable(),
  flaws: z.string().nullable(),
  features: z.array(characterFeatureResponseSchema),
  alliesOrganizations: z.array(characterAllyResponseSchema),
  spellcastingAbility: spellcastingAbilitySchema.nullable(),
  spellSlots: z.array(characterSpellSlotResponseSchema),
  spells: z.array(characterSpellResponseSchema),
  abilityModifiers: abilityModifiersResponseSchema,
  proficiencyBonus: z.number().int().min(2).max(6),
  savingThrowBonuses: savingThrowBonusesResponseSchema,
  skillBonuses: skillBonusesResponseSchema,
  passivePerception: z.number().int(),
  spellSaveDc: z.number().int().positive().nullable(),
  spellAttackBonus: z.number().int().nullable(),
}).superRefine((character, context) => {
  reject2014WeaponMastery(character, context);
});

export type AbilityScores = z.infer<typeof abilityScoresSchema>;
export type AbilityName = z.infer<typeof savingThrowProficiencySchema>;
export type SkillName = z.infer<typeof skillProficiencySchema>;
export type CreateCharacterInput = z.infer<typeof createCharacterSchema>;
export type UpdateCharacterInput = z.infer<typeof updateCharacterSchema>;
export type Character = z.infer<typeof characterSchema>;
export type CharacterItem = z.infer<typeof characterItemResponseSchema>;
export type CharacterAttack = z.infer<typeof characterAttackResponseSchema>;
export type CharacterFeature = z.infer<typeof characterFeatureResponseSchema>;
export type CharacterAlly = z.infer<typeof characterAllyResponseSchema>;
export type CharacterSpell = z.infer<typeof characterSpellResponseSchema>;
export type CharacterSpellSlot = z.infer<typeof characterSpellSlotResponseSchema>;
