export type AbilityScores = {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
};

export type HitDieType = "d6" | "d8" | "d10" | "d12";
export type CharacterSize = "Tiny" | "Small" | "Medium" | "Large" | "Huge" | "Gargantuan";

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
  armorClass: number | null;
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
} & Record<AbilityScoreName, string>;

export const hitDieTypes: HitDieType[] = ["d6", "d8", "d10", "d12"];
export const characterSizes: CharacterSize[] = [
  "Tiny",
  "Small",
  "Medium",
  "Large",
  "Huge",
  "Gargantuan",
];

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
    strength: Number(form.strength),
    dexterity: Number(form.dexterity),
    constitution: Number(form.constitution),
    intelligence: Number(form.intelligence),
    wisdom: Number(form.wisdom),
    charisma: Number(form.charisma),
  };
}
