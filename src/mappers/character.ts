import type { Character } from "../schemas/character.js";

export type CharacterRow = Omit<Character, "createdAt"> & {
  createdAt: Date;
};

export function toCharacter(row: CharacterRow): Character {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
  };
}