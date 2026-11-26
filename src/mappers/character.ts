import type { Character } from "../schemas/character.js";
import { calculateCharacterValues, calculateEquippedArmorClass, type CharacterDerivedValues } from "./character-calculations.js";

type DerivedField = keyof CharacterDerivedValues;

export type CharacterRow = Omit<Character, "createdAt" | DerivedField> & {
  createdAt: Date;
};

export function toCharacter(row: CharacterRow): Character {
  return {
    ...row,
    armorClass: row.armorClass ?? calculateEquippedArmorClass(row),
    createdAt: row.createdAt.toISOString(),
    ...calculateCharacterValues(row),
  };
}
