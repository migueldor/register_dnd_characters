import { z } from "zod";

export const abilityScoresSchema = z.strictObject({
  strength: z.number().int().positive(),
  dexterity: z.number().int().positive(),
  constitution: z.number().int().positive(),
  intelligence: z.number().int().positive(),
  wisdom: z.number().int().positive(),
  charisma: z.number().int().positive(),
});

export const createCharacterSchema = z
  .strictObject({
    name: z.string().trim().min(1),
    species: z.string().trim().min(1),
    characterClass: z.string().trim().min(1),
    level: z.number().int().positive(),
    background: z.string().trim().min(1),
    subclass: z.string().trim().min(1).nullable().optional(),
    experiencePoints: z.number().int().nonnegative().default(0),
    alignment: z.string().trim().min(1).nullable().optional(),
  })
  .extend(abilityScoresSchema.shape);

export const updateCharacterSchema = createCharacterSchema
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
});

export type AbilityScores = z.infer<typeof abilityScoresSchema>;
export type CreateCharacterInput = z.infer<typeof createCharacterSchema>;
export type UpdateCharacterInput = z.infer<typeof updateCharacterSchema>;
export type Character = z.infer<typeof characterSchema>;