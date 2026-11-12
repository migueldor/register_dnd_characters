export type AbilityScores = {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
};

export type Character = {
  id: string;
  name: string;
  species: string;
  characterClass: string;
  level: number;
  background: string | null;
  subclass: string | null;
  experiencePoints: number;
  alignment: string | null;
  createdAt: string;
} & AbilityScores;

export type AbilityScoreName = keyof AbilityScores;

export type CharacterFormValues = {
  name: string;
  species: string;
  characterClass: string;
  level: string;
  background: string;
  subclass: string;
  experiencePoints: string;
  alignment: string;
} & Record<AbilityScoreName, string>;

export const abilityScoreFields: {
  name: AbilityScoreName;
  label: string;
}[] = [
  { name: "strength", label: "Strength" },
  { name: "dexterity", label: "Dexterity" },
  { name: "constitution", label: "Constitution" },
  { name: "intelligence", label: "Intelligence" },
  { name: "wisdom", label: "Wisdom" },
  { name: "charisma", label: "Charisma" },
];

export const emptyCharacterForm: CharacterFormValues = {
  name: "",
  species: "",
  characterClass: "",
  level: "1",
  background: "",
  subclass: "",
  experiencePoints: "0",
  alignment: "",
  strength: "10",
  dexterity: "10",
  constitution: "10",
  intelligence: "10",
  wisdom: "10",
  charisma: "10",
};

export function characterToForm(character: Character): CharacterFormValues {
  return {
    name: character.name,
    species: character.species,
    characterClass: character.characterClass,
    level: String(character.level),
    background: character.background ?? "",
    subclass: character.subclass ?? "",
    experiencePoints: String(character.experiencePoints),
    alignment: character.alignment ?? "",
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
): Omit<Character, "id" | "createdAt"> {
  return {
    name: form.name.trim(),
    species: form.species.trim(),
    characterClass: form.characterClass.trim(),
    level: Number(form.level),
    background: form.background.trim(),
    subclass: form.subclass.trim() || null,
    experiencePoints: Number(form.experiencePoints),
    alignment: form.alignment.trim() || null,
    strength: Number(form.strength),
    dexterity: Number(form.dexterity),
    constitution: Number(form.constitution),
    intelligence: Number(form.intelligence),
    wisdom: Number(form.wisdom),
    charisma: Number(form.charisma),
  };
}
