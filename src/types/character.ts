export type CreateCharacterInput = {
  name: string;
  species: string;
  characterClass: string;
  level: number;
};

export type Character = CreateCharacterInput & {
  id: string;
  createdAt: string;
};