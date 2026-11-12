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

const hitDieTypeSchema = z.enum(["d6", "d8", "d10", "d12"]);

const characterFieldsSchema = z
  .strictObject({
    name: z.string().trim().min(1),
    species: z.string().trim().min(1),
    characterClass: z.string().trim().min(1),
    level: z.number().int().positive(),
    background: z.string().trim().min(1),
    subclass: z.string().trim().min(1).nullable().optional(),
    experiencePoints: z.number().int().nonnegative().default(0),
    alignment: z.string().trim().min(1).nullable().optional(),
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

export const createCharacterSchema = characterFieldsSchema;

export const updateCharacterSchema = characterFieldsSchema
  .partial()
  .extend({
    background: z.string().trim().min(1).nullable().optional(),
    subclass: z.string().trim().min(1).nullable().optional(),
    alignment: z.string().trim().min(1).nullable().optional(),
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

export const characterSchema = createCharacterSchema.extend({
  id: characterIdSchema,
  createdAt: z.iso.datetime(),
  background: z.string().nullable(),
  subclass: z.string().nullable(),
  alignment: z.string().nullable(),
  armorClass: z.number().int().positive().nullable(),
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
});

export type AbilityScores = z.infer<typeof abilityScoresSchema>;
export type CreateCharacterInput = z.infer<typeof createCharacterSchema>;
export type UpdateCharacterInput = z.infer<typeof updateCharacterSchema>;
export type Character = z.infer<typeof characterSchema>;
