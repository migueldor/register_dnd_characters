export type AbilityScores = {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
};

export type CreateCharacterInput = {
  name: string;
  species: string;
  characterClass: string;
  level: number;
} & AbilityScores;

export type Character = CreateCharacterInput & {
  id: string;
  createdAt: string;
};

export type UpdateCharacterInput = Partial<CreateCharacterInput>;