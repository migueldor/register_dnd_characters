import { useEffect, useRef, useState, type FormEventHandler } from "react";
import { useT } from "../../i18n.js";
import {
  abilityScoreFields,
  armorTrainingFields,
  characterSizes,
  characterSizeLabels,
  createEmptyAttackForm,
  createEmptyAllyForm,
  createEmptyFeatureForm,
  createEmptySpellForm,
  createEmptySpellSlotForm,
  createEmptyItemForm,
  hitDieTypes,
  itemTypeFields,
  savingThrowFields,
  skillFields,
  weaponMasteryOptions,
  weaponMasteryLabels,
  type AttackForm,
  type AllyForm,
  type CharacterFormValues,
  type FeatureForm,
  type SpellForm,
  type SpellSlotForm,
  type InventoryItemForm,
  type InventoryWeaponData,
  type ItemType,
} from "./types.js";

type SelectionField =
  | "savingThrowProficiencies"
  | "skillProficiencies"
  | "armorTraining";

type CatalogResource = "spells" | "equipment" | "magic-items" | "classes" | "backgrounds" | "races" | "species" | "subclasses";
type CatalogResult = { index: string; name: string; url: string };

function CatalogAutocomplete({
  label,
  value,
  placeholder,
  results,
  loading,
  error,
  onChange,
  onSelect,
}: {
  label: string;
  value: string;
  placeholder: string;
  results: CatalogResult[];
  loading: boolean;
  error: boolean;
  onChange: (value: string) => void;
  onSelect: (entry: CatalogResult) => void;
}) {
  const t = useT();
  const [dismissedValue, setDismissedValue] = useState<string | null>(null);
  const [isFocused, setIsFocused] = useState(false);
  const showResults = isFocused && value.trim().length >= 2 && dismissedValue !== value.trim();
  return (
    <div className="catalog-autocomplete" onBlurCapture={(event) => {
      const nextTarget = event.relatedTarget;
      if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) setIsFocused(false);
    }}>
      <label>
        {label}
        <input value={value} placeholder={placeholder} autoComplete="off" onFocus={() => setIsFocused(true)} onChange={(event) => { setDismissedValue(null); onChange(event.target.value); }} />
      </label>
      {showResults && (
        <div className="catalog-results" role="listbox" aria-label={`${label} ${t("Sugerencias")}`}>
          {loading ? <p>{t("Buscando…")}</p> : error ? <p>{t("No se pudieron cargar las sugerencias.")}</p> : results.length ? results.map((entry) => (
            <button type="button" role="option" aria-selected="false" key={entry.index} onClick={() => { setDismissedValue(entry.name); setIsFocused(false); onSelect(entry); }}>{entry.name}<span>{t("Seleccionar")}</span></button>
          )) : <p>{t("No se encontraron coincidencias.")}</p>}
        </div>
      )}
    </div>
  );
}

function useCatalogSearch(resource: CatalogResource, ruleset: CharacterFormValues["ruleset"], query: string) {
  const [results, setResults] = useState<CatalogResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const normalizedQuery = query.trim();
    if (normalizedQuery.length < 2) {
      setResults([]);
      setLoading(false);
      setError(false);
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setError(false);
      try {
        const params = new URLSearchParams({ ruleset, q: normalizedQuery });
        const response = await fetch(`/catalog/${resource}?${params}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Catalog request failed.");
        const data = await response.json() as { results?: CatalogResult[] };
        setResults(data.results ?? []);
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [query, resource, ruleset]);

  return { results, loading, error };
}

type SpellCatalogDetails = {
  name?: string;
  level?: number;
  range?: string;
  attack_type?: string;
  damage?: { damage_dice?: string; damage_type?: { name?: string }; damage_at_character_level?: Record<string, string> };
  damage_type?: { name?: string };
  damage_at_character_level?: Record<string, string>;
  dc?: { dc_type?: { name?: string } };
};
type EquipmentCatalogDetails = {
  name?: string;
  weight?: number;
  cost?: { quantity?: number; unit?: string };
  requires_attunement?: string | boolean;
  weapon_category?: string;
  weapon_range?: string;
  category_range?: string;
  equipment_categories?: { index?: string; name?: string }[];
  damage?: { damage_dice?: string; damage_type?: { name?: string } };
  range?: { normal?: number; long?: number };
  properties?: { index?: string; name?: string }[];
  mastery?: { name?: string };
  armor_category?: string;
  armor_class?: { base?: number; dex_bonus?: boolean; max_bonus?: number };
};

function equipmentWeaponData(equipment: EquipmentCatalogDetails): InventoryWeaponData | null {
  if (!equipment.damage?.damage_dice || !equipment.damage.damage_type?.name) return null;

  const categories = equipment.equipment_categories ?? [];
  const categoryLabel = (equipment.weapon_category ?? categories.map((item) => `${item.index ?? ""} ${item.name ?? ""}`).join(" ")).toLocaleLowerCase();
  const weaponCategory = categoryLabel.includes("martial")
    ? "martial"
    : categoryLabel.includes("simple")
      ? "simple"
      : null;
  if (!weaponCategory) return null;

  const rangeLabel = (equipment.weapon_range ?? equipment.category_range ?? categories.map((item) => `${item.index ?? ""} ${item.name ?? ""}`).join(" ")).toLocaleLowerCase();
  const weaponRange = rangeLabel.includes("ranged") ? "ranged" : rangeLabel.includes("melee") ? "melee" : null;
  const range = equipment.range;
  const rangeText = range?.normal === undefined
    ? ""
    : weaponRange === "ranged" && range.long !== undefined
      ? `${range.normal}/${range.long} ft.`
      : weaponRange === "melee"
        ? `Melee (${range.normal} ft.)`
        : `${range.normal} ft.`;
  const properties = (equipment.properties ?? []).map((property) => property.name ?? property.index ?? "").filter(Boolean);
  const masteryNames = ["Cleave", "Graze", "Nick", "Push", "Sap", "Slow", "Topple", "Vex"] as const;
  const mastery = masteryNames.find((name) => name.toLocaleLowerCase() === equipment.mastery?.name?.toLocaleLowerCase()) ?? null;

  return {
    weaponCategory,
    weaponRange,
    damage: equipment.damage.damage_dice,
    damageType: equipment.damage.damage_type.name,
    range: rangeText,
    properties,
    finesse: properties.some((property) => property.toLocaleLowerCase() === "finesse"),
    mastery,
  };
}

function createWeaponAttack(item: Pick<InventoryItemForm, "name" | "weaponData">, form: CharacterFormValues): AttackForm | null {
  const data = item.weaponData;
  if (!data) return null;

  const dexterityModifier = Math.floor((Number(form.dexterity) - 10) / 2);
  const strengthModifier = Math.floor((Number(form.strength) - 10) / 2);
  const abilityModifier = data.finesse
    ? Math.max(strengthModifier, dexterityModifier)
    : data.weaponRange === "ranged" ? dexterityModifier : strengthModifier;
  const proficiencies = form.weaponProficienciesText.toLocaleLowerCase();
  const hasWeaponProficiency = proficiencies.split("\n").some((entry) => {
    const proficiency = entry.trim();
    return proficiency === item.name.toLocaleLowerCase() ||
      (data.weaponCategory === "simple" && proficiency.includes("simple weapon")) ||
      (data.weaponCategory === "martial" && proficiency.includes("martial weapon"));
  });
  const level = Math.max(1, Number(form.level) || 1);
  const proficiencyBonus = Math.min(6, Math.floor((level - 1) / 4) + 2);
  const attack = createEmptyAttackForm();
  attack.attackType = "weapon";
  attack.name = item.name;
  attack.attackBonusOrDc = String(abilityModifier + (hasWeaponProficiency ? proficiencyBonus : 0));
  attack.damage = data.damage;
  attack.damageType = data.damageType;
  attack.range = data.range;
  attack.mastery = form.ruleset === "2024" ? data.mastery ?? "" : "";
  attack.notes = data.properties.join(", ");
  return attack;
}

function createCantripAttack(spell: SpellCatalogDetails, form: CharacterFormValues, name: string): AttackForm | null {
  if (spell.level !== 0) return null;
  const attackType = spell.attack_type?.toLocaleLowerCase() ?? "";
  const hasAttackRoll = attackType.includes("ranged") || attackType.includes("melee");
  const hasSave = Boolean(spell.dc?.dc_type?.name) || attackType.includes("save");
  const damageByLevel = spell.damage?.damage_at_character_level ?? spell.damage_at_character_level;
  const level = Math.max(1, Number(form.level) || 1);
  const levelKey = level >= 17 ? "17" : level >= 11 ? "11" : level >= 5 ? "5" : "1";
  const damage = damageByLevel?.[levelKey] ?? spell.damage?.damage_dice ?? "";
  const damageType = spell.damage?.damage_type?.name ?? spell.damage_type?.name ?? "";
  const abilityScore = form.spellcastingAbility ? Number(form[form.spellcastingAbility]) || 10 : 10;
  const abilityModifier = Math.floor((abilityScore - 10) / 2);
  const proficiencyBonus = Math.min(6, Math.floor((level - 1) / 4) + 2);
  const attack = createEmptyAttackForm();
  attack.attackType = "cantrip";
  attack.name = name;
  attack.attackBonusOrDc = String(hasSave ? 8 + proficiencyBonus + abilityModifier : hasAttackRoll ? proficiencyBonus + abilityModifier : "");
  attack.damage = damage;
  attack.damageType = damageType;
  attack.range = spell.range ?? "";
  attack.notes = spell.dc?.dc_type?.name ? `Save: ${spell.dc.dc_type.name}` : "";
  return attack;
}

function equipmentCostInCopper(cost: EquipmentCatalogDetails["cost"]): string {
  if (!cost?.quantity || !cost.unit) return "";
  const copperPerUnit: Record<string, number> = { cp: 1, sp: 10, ep: 50, gp: 100, pp: 1000 };
  const amount = copperPerUnit[cost.unit.toLowerCase()];
  return amount === undefined ? "" : String(Math.round(cost.quantity * amount));
}

function calculateArmorClassFromEquipment(
  items: InventoryItemForm[],
  dexterity: number,
  hasShield: boolean,
  forceUnarmored: boolean,
): number | null {
  const equippedArmor = items.filter((item) =>
    item.equipped && item.armorCategory !== null &&
    ["light", "medium", "heavy"].includes(item.armorCategory) &&
    item.armorClassBase !== null,
  );
  if (equippedArmor.length > 1) return null;

  const equippedShields = items.filter((item) => item.equipped && item.armorCategory === "shield");
  const hasWornArmor = equippedArmor.length === 1;
  const hasShieldBonus = hasShield || equippedShields.length > 0;
  if (!hasWornArmor && !hasShieldBonus && !forceUnarmored) return null;

  const dexterityModifier = Math.floor((dexterity - 10) / 2);
  const shieldBonus = hasShieldBonus
    ? Math.max(2, ...equippedShields.map((item) => item.armorClassBase ?? 2))
    : 0;
  const armor = equippedArmor[0];
  if (!armor) return 10 + dexterityModifier + shieldBonus;

  const dexterityBonus = armor.armorClassDexBonus
    ? Math.min(dexterityModifier, armor.armorClassMaxDexBonus ?? Number.POSITIVE_INFINITY)
    : 0;
  return armor.armorClassBase! + dexterityBonus + shieldBonus;
}

type CharacterFormProps = {
  form: CharacterFormValues;
  onChange: <Field extends keyof CharacterFormValues>(
    field: Field,
    value: CharacterFormValues[Field],
  ) => void;
  onSubmit: FormEventHandler<HTMLFormElement>;
  submitLabel: string;
};

export default function CharacterForm({
  form,
  onChange,
  onSubmit,
  submitLabel,
}: CharacterFormProps) {
  const t = useT();
  const [spellQuery, setSpellQuery] = useState("");
  const [equipmentQuery, setEquipmentQuery] = useState("");
  const [spellPickError, setSpellPickError] = useState(false);
  const [equipmentPickError, setEquipmentPickError] = useState(false);
  const [classSelection, setClassSelection] = useState<{ index: string; subclasses: CatalogResult[] } | null>(null);
  const formRef = useRef(form);
  const hydratedWeaponItems = useRef(new Set<string>());
  formRef.current = form;
  const [equipmentResource, setEquipmentResource] = useState<"equipment" | "magic-items">("equipment");
  const spellCatalog = useCatalogSearch("spells", form.ruleset, spellQuery);
  const equipmentCatalog = useCatalogSearch(equipmentResource, form.ruleset, equipmentQuery);
  const speciesCatalog = useCatalogSearch(form.ruleset === "2014" ? "races" : "species", form.ruleset, form.species);
  const classCatalog = useCatalogSearch("classes", form.ruleset, form.characterClass);
  const backgroundCatalog = useCatalogSearch("backgrounds", form.ruleset, form.background);
  const subclassCatalog = useCatalogSearch("subclasses", form.ruleset, form.subclass);
  const availableSubclassIndexes = classSelection?.subclasses.map((subclass) => subclass.index);
  const subclassResults = availableSubclassIndexes
    ? subclassCatalog.results.filter((subclass) => availableSubclassIndexes.includes(subclass.index))
    : subclassCatalog.results;

  useEffect(() => {
    const candidates = form.items.filter((item) =>
      item.equipped && item.itemType === "equipment" && item.weaponData === null &&
      !hydratedWeaponItems.current.has(item.formId),
    );
    for (const item of candidates) hydratedWeaponItems.current.add(item.formId);

    for (const item of candidates) {
      void (async () => {
        try {
          const params = new URLSearchParams({ ruleset: form.ruleset, q: item.name });
          const listResponse = await fetch(`/catalog/equipment?${params}`);
          if (!listResponse.ok) return;
          const list = await listResponse.json() as { results?: CatalogResult[] };
          const match = list.results?.find((entry) => entry.name.trim().toLocaleLowerCase() === item.name.trim().toLocaleLowerCase());
          if (!match) return;
          const detailResponse = await fetch(`/catalog/equipment/${match.index}?ruleset=${form.ruleset}`);
          if (!detailResponse.ok) return;
          const details = await detailResponse.json() as EquipmentCatalogDetails;
          const weaponData = equipmentWeaponData(details);
          if (!weaponData) return;

          const latestForm = formRef.current;
          const currentItem = latestForm.items.find((entry) => entry.formId === item.formId);
          if (!currentItem?.equipped || currentItem.weaponData !== null) return;
          const updatedItems = latestForm.items.map((entry) => entry.formId === item.formId ? { ...entry, weaponData } : entry);
          onChange("items", updatedItems);

          const normalizedName = currentItem.name.trim().toLocaleLowerCase();
          if (!latestForm.attacks.some((attack) => attack.name.trim().toLocaleLowerCase() === normalizedName)) {
            const attack = createWeaponAttack({ ...currentItem, weaponData }, latestForm);
            if (attack) onChange("attacks", [...latestForm.attacks, attack]);
          }
        } catch {
          // Keep the inventory item usable as a manually entered item if the catalog is unavailable.
        }
      })();
    }
  }, [form.items, form.ruleset]);
  const hasMultipleEquippedArmors = form.items.filter((item) =>
    item.equipped && ["light", "medium", "heavy"].includes(item.armorCategory ?? ""),
  ).length > 1;

  async function selectClass(entry: CatalogResult) {
    setClassSelection({ index: entry.index, subclasses: [] });
    onChange("characterClass", entry.name);
    onChange("subclass", "");
    try {
      const response = await fetch(`/catalog/classes/${entry.index}?ruleset=${form.ruleset}`);
      if (!response.ok) throw new Error("Could not load class details.");
      const details = await response.json() as { subclasses?: CatalogResult[] };
      setClassSelection({ index: entry.index, subclasses: details.subclasses ?? [] });
    } catch {
      setClassSelection(null);
    }
  }

  async function addCatalogSpell(entry: CatalogResult) {
    setSpellPickError(false);
    try {
      const response = await fetch(`/catalog/spells/${entry.index}?ruleset=${form.ruleset}`);
      if (!response.ok) throw new Error("Could not load spell.");
      const spell = await response.json() as SpellCatalogDetails;
      const formSpell = createEmptySpellForm();
      formSpell.name = spell.name ?? entry.name;
      formSpell.spellLevel = String(spell.level ?? 0);
      onChange("spells", [...form.spells, formSpell]);
      const cantrip = createCantripAttack(spell, form, formSpell.name);
      if (cantrip && !form.attacks.some((attack) => attack.name.trim().toLocaleLowerCase() === formSpell.name.trim().toLocaleLowerCase())) {
        onChange("attacks", [...form.attacks, cantrip]);
      }
      setSpellQuery("");
    } catch {
      setSpellPickError(true);
    }
  }

  async function addCatalogEquipment(entry: CatalogResult) {
    setEquipmentPickError(false);
    try {
      const response = await fetch(`/catalog/${equipmentResource}/${entry.index}?ruleset=${form.ruleset}`);
      if (!response.ok) throw new Error("Could not load equipment.");
      const equipment = await response.json() as EquipmentCatalogDetails;
      const item = createEmptyItemForm();
      item.itemType = equipmentResource === "magic-items" ? "magic_item" : "equipment";
      item.name = equipment.name ?? entry.name;
      item.weight = equipment.weight === undefined ? "" : String(equipment.weight);
      item.valueCopper = equipmentCostInCopper(equipment.cost);
      item.requiresAttunement = Boolean(equipment.requires_attunement);
      item.weaponData = item.itemType === "equipment" ? equipmentWeaponData(equipment) : null;
      const armorCategory = equipment.armor_category?.toLocaleLowerCase();
      if (armorCategory === "light" || armorCategory === "medium" || armorCategory === "heavy" || armorCategory === "shield") {
        item.armorCategory = armorCategory;
        item.armorClassBase = equipment.armor_class?.base ?? null;
        item.armorClassDexBonus = equipment.armor_class?.dex_bonus ?? null;
        item.armorClassMaxDexBonus = equipment.armor_class?.max_bonus ?? null;
      }
      onChange("items", [...form.items, item]);
      setEquipmentQuery("");
    } catch {
      setEquipmentPickError(true);
    }
  }
  function toggleSelection<Field extends SelectionField>(
    field: Field,
    value: CharacterFormValues[Field][number],
    checked: boolean,
  ) {
    const currentValues = form[field] as string[];
    const updatedValues = checked
      ? [...currentValues, value as string]
      : currentValues.filter((item) => item !== value);

    onChange(field, updatedValues as CharacterFormValues[Field]);
  }

  function updateItem(index: number, changes: Partial<InventoryItemForm>) {
    const previousItem = form.items[index];
    const updatedItems = form.items.map((item, itemIndex) => {
      if (itemIndex !== index) return item;

      const updatedItem = { ...item, ...changes };
      if (changes.name !== undefined || changes.itemType !== undefined) {
        updatedItem.armorCategory = null;
        updatedItem.armorClassBase = null;
        updatedItem.armorClassDexBonus = null;
        updatedItem.armorClassMaxDexBonus = null;
        updatedItem.weaponData = null;
      }
      if (changes.itemType && changes.itemType !== "magic_item") {
        updatedItem.requiresAttunement = false;
        updatedItem.attuned = false;
      }
      if (changes.requiresAttunement === false) {
        updatedItem.attuned = false;
      }
      if (changes.attuned === true) {
        updatedItem.requiresAttunement = true;
      }
      return updatedItem;
    });

    onChange("items", updatedItems);
    const armorChanged = previousItem && (
      previousItem.armorCategory !== null ||
      updatedItems[index]?.armorCategory != null
    );
    if (armorChanged && (changes.equipped !== undefined || changes.name !== undefined || changes.itemType !== undefined)) {
      const armorClass = calculateArmorClassFromEquipment(updatedItems, Number(form.dexterity), form.shield, true);
      if (armorClass !== null) onChange("armorClass", String(armorClass));
    }
    if (previousItem && !previousItem.equipped && updatedItems[index]?.equipped && updatedItems[index].weaponData) {
      const normalizedName = updatedItems[index].name.trim().toLocaleLowerCase();
      if (!form.attacks.some((attack) => attack.name.trim().toLocaleLowerCase() === normalizedName)) {
        const attack = createWeaponAttack(updatedItems[index], form);
        if (attack) onChange("attacks", [...form.attacks, attack]);
      }
    }
  }

  function updateAttack(index: number, changes: Partial<AttackForm>) {
    onChange(
      "attacks",
      form.attacks.map((attack, attackIndex) =>
        attackIndex === index
          ? {
              ...attack,
              ...changes,
              ...(changes.attackType === "cantrip" ? { mastery: "" as const } : {}),
            }
          : attack,
      ),
    );
  }

  function updateFeature(index: number, changes: Partial<FeatureForm>) {
    onChange("features", form.features.map((feature, i) => i === index ? { ...feature, ...changes } : feature));
  }

  function updateAlly(index: number, changes: Partial<AllyForm>) {
    onChange("alliesOrganizations", form.alliesOrganizations.map((entry, i) => i === index ? { ...entry, ...changes } : entry));
  }

  function updateSpell(index: number, changes: Partial<SpellForm>) {
    onChange("spells", form.spells.map((spell, i) => i === index ? { ...spell, ...changes } : spell));
  }

  function updateSpellSlot(index: number, changes: Partial<SpellSlotForm>) {
    onChange("spellSlots", form.spellSlots.map((slot, i) => i === index ? { ...slot, ...changes } : slot));
  }

  return (
    <form className="character-form" onSubmit={onSubmit}>
      <section className="form-section">
        <p className="eyebrow">01 · {t("Identidad y progresión")}</p>
        <h2>{t("¿Quién es tu personaje?")}</h2>

        <label>
          {t("Reglas")}
          <select value={form.ruleset} onChange={(event) => onChange("ruleset", event.target.value as CharacterFormValues["ruleset"])}>
            <option value="2014">D&D 5e (2014)</option>
            <option value="2024">D&D 5e (2024)</option>
          </select>
        </label>

        <label>
          {t("Nombre del personaje")}
          <input
            required
            value={form.name}
            onChange={(event) => onChange("name", event.target.value)}
          />
        </label>

        <CatalogAutocomplete
          label={t(form.ruleset === "2014" ? "Raza" : "Especie")}
          value={form.species}
          placeholder={t("Escribe para ver sugerencias…")}
          results={speciesCatalog.results}
          loading={speciesCatalog.loading}
          error={speciesCatalog.error}
          onChange={(value) => onChange("species", value)}
          onSelect={(entry) => onChange("species", entry.name)}
        />

        <CatalogAutocomplete
          label={t("Clase")}
          value={form.characterClass}
          placeholder={t("Escribe para ver sugerencias…")}
          results={classCatalog.results}
          loading={classCatalog.loading}
          error={classCatalog.error}
          onChange={(value) => {
            setClassSelection(null);
            onChange("characterClass", value);
          }}
          onSelect={(entry) => void selectClass(entry)}
        />

        <div className="form-field-row">
          <label>
            {t("Nivel")}
            <input
              required
              type="number"
              min="1"
              step="1"
              value={form.level}
              onChange={(event) => onChange("level", event.target.value)}
            />
          </label>
          <label>
            {t("Puntos de experiencia")}
            <input
              required
              type="number"
              min="0"
              step="1"
              value={form.experiencePoints}
              onChange={(event) =>
                onChange("experiencePoints", event.target.value)
              }
            />
          </label>
        </div>

        <CatalogAutocomplete
          label={t("Trasfondo")}
          value={form.background}
          placeholder={t("Escribe para ver sugerencias…")}
          results={backgroundCatalog.results}
          loading={backgroundCatalog.loading}
          error={backgroundCatalog.error}
          onChange={(value) => onChange("background", value)}
          onSelect={(entry) => onChange("background", entry.name)}
        />

        <CatalogAutocomplete
          label={`${t("Subclase")} (${t("Opcional")})`}
          value={form.subclass}
          placeholder={t("Elige primero una clase para filtrar sugerencias…")}
          results={subclassResults}
          loading={subclassCatalog.loading}
          error={subclassCatalog.error}
          onChange={(value) => onChange("subclass", value)}
          onSelect={(entry) => onChange("subclass", entry.name)}
        />

        <label>
          {t("Alineamiento")} <span className="optional-label">{t("Opcional")}</span>
          <input
            value={form.alignment}
            onChange={(event) => onChange("alignment", event.target.value)}
          />
        </label>
      </section>

      <section className="form-section">
        <p className="eyebrow">02 · {t("Puntuaciones de característica")}</p>
        <h2>{t("Define las seis características")}</h2>
        <p className="section-hint">
          {t("Introduce un número entero positivo para cada característica.")}
        </p>

        <div className="ability-score-grid">
          {abilityScoreFields.map(({ name, label }) => (
            <label key={name}>
              {t(label)}
              <input
                required
                type="number"
                min="1"
                step="1"
                value={form[name]}
                onChange={(event) => {
                  const value = event.target.value;
                  onChange(name, value);
                  if (name === "dexterity" && Number.isFinite(Number(value)) && Number(value) > 0) {
                    const armorClass = calculateArmorClassFromEquipment(form.items, Number(value), form.shield, false);
                    if (armorClass !== null) onChange("armorClass", String(armorClass));
                  }
                }}
              />
            </label>
          ))}
        </div>
      </section>

      <section className="form-section resource-section">
        <p className="eyebrow">03 · {t("Combate y recursos")}</p>
        <h2>{t("Registra lo esencial")}</h2>

        <div className="resource-field-grid">
          <label>
            {t("Clase de Armadura")} <span className="optional-label">{t("Opcional")}</span>
            <input
              type="number"
              min="1"
              step="1"
              value={form.armorClass}
              onChange={(event) => onChange("armorClass", event.target.value)}
            />
            <span className="section-hint">{t("Se actualiza al equipar armadura del catálogo; puedes editarlo manualmente.")}</span>
            {hasMultipleEquippedArmors && <span className="armor-ac-warning" role="status">{t("Equipa una sola armadura para calcular la CA automáticamente.")}</span>}
          </label>
          <label>
            {t("Tamaño")} <span className="optional-label">{t("Opcional")}</span>
            <select
              value={form.size}
              onChange={(event) =>
                onChange("size", event.target.value as CharacterFormValues["size"])
              }
            >
              <option value="">{t("Sin definir")}</option>
              {characterSizes.map((size) => (
                <option key={size} value={size}>{t(characterSizeLabels[size])}</option>
              ))}
            </select>
          </label>
          <label>
            {t("Velocidad (pies)")} <span className="optional-label">{t("Opcional")}</span>
            <input
              type="number"
              min="0"
              step="1"
              value={form.speed}
              onChange={(event) => onChange("speed", event.target.value)}
            />
          </label>
          <label>
            {t("PG actuales")} <span className="optional-label">{t("Opcional")}</span>
            <input
              type="number"
              min="0"
              step="1"
              value={form.currentHitPoints}
              onChange={(event) => onChange("currentHitPoints", event.target.value)}
            />
          </label>
          <label>
            {t("PG máximos")} <span className="optional-label">{t("Opcional")}</span>
            <input
              type="number"
              min="1"
              step="1"
              value={form.maximumHitPoints}
              onChange={(event) => onChange("maximumHitPoints", event.target.value)}
            />
          </label>
          <label>
            {t("PG temporales")}
            <input
              required
              type="number"
              min="0"
              step="1"
              value={form.temporaryHitPoints}
              onChange={(event) => onChange("temporaryHitPoints", event.target.value)}
            />
          </label>
          <label>
            {t("Dado de golpe")} <span className="optional-label">{t("Opcional")}</span>
            <select
              value={form.hitDieType}
              onChange={(event) =>
                onChange(
                  "hitDieType",
                  event.target.value as CharacterFormValues["hitDieType"],
                )
              }
            >
              <option value="">{t("Sin definir")}</option>
              {hitDieTypes.map((die) => (
                <option key={die} value={die}>{die}</option>
              ))}
            </select>
          </label>
          <label>
            {t("Dados de golpe gastados")}
            <input
              required
              type="number"
              min="0"
              max={form.level || undefined}
              step="1"
              value={form.hitDiceSpent}
              onChange={(event) => onChange("hitDiceSpent", event.target.value)}
            />
          </label>
          <label>
            {t("Éxitos en salvaciones contra muerte")}
            <input
              required
              type="number"
              min="0"
              max="3"
              step="1"
              value={form.deathSaveSuccesses}
              onChange={(event) => onChange("deathSaveSuccesses", event.target.value)}
            />
          </label>
          <label>
            {t("Fallos en salvaciones contra muerte")}
            <input
              required
              type="number"
              min="0"
              max="3"
              step="1"
              value={form.deathSaveFailures}
              onChange={(event) => onChange("deathSaveFailures", event.target.value)}
            />
          </label>
          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={form.shield}
              onChange={(event) => {
                const hasShield = event.target.checked;
                onChange("shield", hasShield);
                const armorClass = calculateArmorClassFromEquipment(form.items, Number(form.dexterity), hasShield, true);
                if (armorClass !== null) onChange("armorClass", String(armorClass));
              }}
            />
            {t("Escudo equipado")}
          </label>
          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={form.heroicInspiration}
              onChange={(event) => onChange("heroicInspiration", event.target.checked)}
            />
            {t(form.ruleset === "2014" ? "Inspiración" : "Inspiración heroica")}
          </label>
        </div>
      </section>

      <section className="form-section resource-section">
        <p className="eyebrow">04 · {t("Competencias")}</p>
        <h2>{t("Registra competencias")}</h2>

        <div className="proficiency-selection-grid">
          <fieldset className="selection-fieldset">
            <legend>{t("Competencias en tiradas de salvación")}</legend>
            <div className="option-grid two-column-options">
              {savingThrowFields.map(({ name, label }) => (
                <label className="checkbox-option" key={name}>
                  <input
                    type="checkbox"
                    checked={form.savingThrowProficiencies.includes(name)}
                    onChange={(event) =>
                      toggleSelection("savingThrowProficiencies", name, event.target.checked)
                    }
                  />
                  {t(label)}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="selection-fieldset">
            <legend>{t("Competencias en habilidades")}</legend>
            <div className="option-grid two-column-options">
              {skillFields.map(({ name, label }) => (
                <label className="checkbox-option" key={name}>
                  <input
                    type="checkbox"
                    checked={form.skillProficiencies.includes(name)}
                    onChange={(event) =>
                      toggleSelection("skillProficiencies", name, event.target.checked)
                    }
                  />
                  {t(label)}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="selection-fieldset">
            <legend>{t(form.ruleset === "2014" ? "Competencias con armaduras" : "Entrenamiento con armaduras")}</legend>
            <div className="option-grid two-column-options">
              {armorTrainingFields.map(({ name, label }) => (
                <label className="checkbox-option" key={name}>
                  <input
                    type="checkbox"
                    checked={form.armorTraining.includes(name)}
                    onChange={(event) =>
                      toggleSelection("armorTraining", name, event.target.checked)
                    }
                  />
                  {t(label)}
                </label>
              ))}
            </div>
          </fieldset>

          <label>
            {t("Competencias con armas")}
            <span className="optional-label">{t("Una entrada por línea")}</span>
            <textarea
              rows={4}
              value={form.weaponProficienciesText}
              onChange={(event) =>
                onChange("weaponProficienciesText", event.target.value)
              }
              placeholder={t("Armas sencillas\nArmas marciales")}
            />
          </label>

          <label>
            {t("Competencias con herramientas")}
            <span className="optional-label">{t("Una entrada por línea")}</span>
            <textarea
              rows={4}
              value={form.toolProficienciesText}
              onChange={(event) => onChange("toolProficienciesText", event.target.value)}
              placeholder={t("Herramientas de ladrón\nKit de herboristería")}
            />
          </label>

          <label>
            {t("Idiomas")}
            <span className="optional-label">{t("Una entrada por línea")}</span>
            <textarea
              rows={4}
              value={form.languagesText}
              onChange={(event) => onChange("languagesText", event.target.value)}
              placeholder={t("Común\nÉlfico")}
            />
          </label>
        </div>
      </section>

      <section className="form-section resource-section">
        <p className="eyebrow">05 · {t("Monedas")}</p>
        <h2>{t("Monedero")}</h2>
        <div className="coins-grid">
          {([
            ["copperPieces", "Cobre (PC)"],
            ["silverPieces", "Plata (PP)"],
            ["electrumPieces", "Electro (PE)"],
            ["goldPieces", "Oro (PO)"],
            ["platinumPieces", "Platino (PPT)"],
          ] as const).map(([field, label]) => (
            <label key={field}>
              {t(label)}
              <input
                required
                type="number"
                min="0"
                step="1"
                value={form[field]}
                onChange={(event) => onChange(field, event.target.value)}
              />
            </label>
          ))}
        </div>
      </section>

      <section className="form-section resource-section">
        <div className="entry-section-heading">
          <div>
            <p className="eyebrow">06 · {t("Ataques")}</p>
            <h2>{t("Armas y trucos de daño")}</h2>
          </div>
          <button
            className="secondary-button"
            type="button"
            onClick={() => onChange("attacks", [...form.attacks, createEmptyAttackForm()])}
          >
            {t("Añadir ataque")}
          </button>
        </div>

        {form.attacks.length === 0 ? (
          <p className="section-hint">{t("Aún no has añadido ataques ni trucos de daño.")}</p>
        ) : (
          <div className="entry-list">
            {form.attacks.map((attack, index) => (
              <fieldset className="entry-card" key={attack.formId}>
                <legend>{t("Ataque")} {index + 1}</legend>
                <button
                  className="remove-entry-button"
                  type="button"
                  onClick={() =>
                    onChange(
                      "attacks",
                      form.attacks.filter((item) => item.formId !== attack.formId),
                    )
                  }
                >
                  {t("Quitar")}
                </button>
                <div className="entry-grid">
                  <label>
                    {t("Tipo")}
                    <select
                      value={attack.attackType}
                      onChange={(event) =>
                        updateAttack(index, {
                          attackType: event.target.value as AttackForm["attackType"],
                        })
                      }
                    >
                      <option value="weapon">{t("Arma")}</option>
                      <option value="cantrip">{t("Truco de daño")}</option>
                    </select>
                  </label>
                  <label>
                    {t("Nombre")}
                    <input
                      required
                      value={attack.name}
                      onChange={(event) => updateAttack(index, { name: event.target.value })}
                    />
                  </label>
                  <label>
                    {t("Bonificador de ataque / CD")}
                    <input
                      type="number"
                      step="1"
                      value={attack.attackBonusOrDc}
                      onChange={(event) =>
                        updateAttack(index, { attackBonusOrDc: event.target.value })
                      }
                    />
                  </label>
                  <label>
                    {t("Fórmula de daño")}
                    <input
                      value={attack.damage}
                      placeholder="1d8 + 3"
                      onChange={(event) => updateAttack(index, { damage: event.target.value })}
                    />
                  </label>
                  <label>
                    {t("Tipo de daño")}
                    <input
                      value={attack.damageType}
                      placeholder={t("Cortante")}
                      onChange={(event) =>
                        updateAttack(index, { damageType: event.target.value })
                      }
                    />
                  </label>
                  <label>
                    {t("Alcance")}
                    <input
                      value={attack.range}
                      placeholder={t("Cuerpo a cuerpo o 30/120 pies")}
                      onChange={(event) => updateAttack(index, { range: event.target.value })}
                    />
                  </label>
                  {attack.attackType === "weapon" && form.ruleset === "2024" && (
                    <label>
                      {t("Maestría con armas")} <span className="optional-label">{t("Opcional")}</span>
                      <select
                        value={attack.mastery}
                        onChange={(event) =>
                          updateAttack(index, {
                            mastery: event.target.value as AttackForm["mastery"],
                          })
                        }
                      >
                        <option value="">{t("Ninguna")}</option>
                        {weaponMasteryOptions.map((mastery) => (
                          <option key={mastery} value={mastery}>{t(weaponMasteryLabels[mastery])}</option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label className="entry-notes-field">
                    {t("Notas")}
                    <textarea
                      rows={2}
                      value={attack.notes}
                      onChange={(event) => updateAttack(index, { notes: event.target.value })}
                    />
                  </label>
                </div>
              </fieldset>
            ))}
          </div>
        )}
      </section>

      <section className="form-section resource-section">
        <div className="entry-section-heading">
          <div>
            <p className="eyebrow">07 · {t("Equipo")}</p>
            <h2>{t("Equipo, tesoros y objetos mágicos")}</h2>
          </div>
          <button
            className="secondary-button"
            type="button"
            onClick={() => onChange("items", [...form.items, createEmptyItemForm()])}
          >
            {t("Añadir objeto")}
          </button>
        </div>

        <div className="catalog-picker-layout">
          <label>
            {t("Catálogo")}
            <select value={equipmentResource} onChange={(event) => { setEquipmentResource(event.target.value as typeof equipmentResource); setEquipmentQuery(""); }}>
              <option value="equipment">{t("Equipo")}</option>
              <option value="magic-items">{t("Objetos mágicos")}</option>
            </select>
          </label>
          <CatalogAutocomplete
            label={t("Buscar en el catálogo SRD")}
            value={equipmentQuery}
            placeholder={t("Busca un arma, armadura u objeto…")}
            results={equipmentCatalog.results}
            loading={equipmentCatalog.loading}
            error={equipmentCatalog.error}
            onChange={setEquipmentQuery}
            onSelect={(entry) => void addCatalogEquipment(entry)}
          />
        </div>
        <p className="catalog-attribution">{t("Datos de referencia SRD proporcionados por D&D 5e API.")}</p>
        {equipmentPickError && <p className="error" role="alert">{t("No se pudo añadir ese objeto. Inténtalo de nuevo.")}</p>}

        {form.items.length === 0 ? (
          <p className="section-hint">{t("Aún no has añadido objetos al equipo.")}</p>
        ) : (
          <div className="entry-list">
            {form.items.map((item, index) => (
              <fieldset className="entry-card" key={item.formId}>
                <legend>{t("Objeto")} {index + 1}</legend>
                <button
                  className="remove-entry-button"
                  type="button"
                  onClick={() =>
                    {
                      const updatedItems = form.items.filter((entry) => entry.formId !== item.formId);
                      onChange("items", updatedItems);
                      if (item.equipped && item.armorCategory !== null) {
                        const armorClass = calculateArmorClassFromEquipment(updatedItems, Number(form.dexterity), form.shield, true);
                        if (armorClass !== null) onChange("armorClass", String(armorClass));
                      }
                    }
                  }
                >
                  {t("Quitar")}
                </button>
                <div className="entry-grid">
                  <label>
                    {t("Tipo")}
                    <select
                      value={item.itemType}
                      onChange={(event) =>
                        updateItem(index, { itemType: event.target.value as ItemType })
                      }
                    >
                      {itemTypeFields.map(({ name, label }) => (
                        <option key={name} value={name}>{t(label)}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    {t("Nombre")}
                    <input
                      required
                      value={item.name}
                      onChange={(event) => updateItem(index, { name: event.target.value })}
                    />
                  </label>
                  <label>
                    {t("Cantidad")}
                    <input
                      required
                      type="number"
                      min="1"
                      step="1"
                      value={item.quantity}
                      onChange={(event) => updateItem(index, { quantity: event.target.value })}
                    />
                  </label>
                  <label>
                    {t("Peso (libras)")}
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.weight}
                      onChange={(event) => updateItem(index, { weight: event.target.value })}
                    />
                  </label>
                  <label>
                    {t("Valor (PC)")}
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={item.valueCopper}
                      onChange={(event) => updateItem(index, { valueCopper: event.target.value })}
                    />
                  </label>
                  <label className="checkbox-field">
                    <input
                      type="checkbox"
                      checked={item.equipped}
                      onChange={(event) => updateItem(index, { equipped: event.target.checked })}
                    />
                    {t("Equipado")}
                  </label>
                  {item.itemType === "magic_item" && (
                    <>
                      <label className="checkbox-field">
                        <input
                          type="checkbox"
                          checked={item.requiresAttunement}
                          onChange={(event) =>
                            updateItem(index, { requiresAttunement: event.target.checked })
                          }
                        />
                        {t("Requiere sintonización")}
                      </label>
                      <label className="checkbox-field">
                        <input
                          type="checkbox"
                          checked={item.attuned}
                          disabled={
                            !item.requiresAttunement ||
                            (!item.attuned && form.items.filter((entry) => entry.attuned).length >= 3)
                          }
                          onChange={(event) => updateItem(index, { attuned: event.target.checked })}
                        />
                        {t("Sintonizado")}
                      </label>
                      {form.items.filter((entry) => entry.attuned).length >= 3 && !item.attuned && (
                        <p className="section-hint attunement-hint">{t("Un personaje puede sintonizarse con un máximo de tres objetos.")}</p>
                      )}
                    </>
                  )}
                  <label className="entry-notes-field">
                    {t("Descripción / notas")}
                    <textarea
                      rows={2}
                      value={item.description ?? ""}
                      onChange={(event) => updateItem(index, { description: event.target.value })}
                    />
                  </label>
                </div>
              </fieldset>
            ))}
          </div>
        )}
      </section>

      <section className="form-section resource-section">
        <p className="eyebrow">08 · {t("Rasgos e historia")}</p>
        <h2>{t("Historia del personaje")}</h2>
        <div className="entry-grid">
          {([
            ["appearance", "Aspecto"], ["backstory", "Historia personal"],
            ["personalityTraits", "Rasgos de personalidad"], ["ideals", "Ideales"],
            ["bonds", "Vínculos"], ["flaws", "Defectos"],
          ] as const).map(([field, label]) => (
            <label className="entry-notes-field" key={field}>
              {t(label)}
              <textarea rows={3} value={form[field]} onChange={(event) => onChange(field, event.target.value)} />
            </label>
          ))}
        </div>
      </section>

      <section className="form-section resource-section">
        <div className="entry-section-heading">
          <div><p className="eyebrow">{t("Rasgos y dotes")}</p><h2>{t("Rasgos, dotes y capacidades")}</h2></div>
          <button className="secondary-button" type="button" onClick={() => onChange("features", [...form.features, createEmptyFeatureForm()])}>{t("Añadir rasgo")}</button>
        </div>
        {form.features.length === 0 ? <p className="section-hint">{t("No hay rasgos registrados.")}</p> : (
          <div className="entry-list">{form.features.map((feature, index) => (
            <fieldset className="entry-card" key={feature.formId}>
              <legend>{t("Rasgo")} {index + 1}</legend>
              <button className="remove-entry-button" type="button" onClick={() => onChange("features", form.features.filter((item) => item.formId !== feature.formId))}>{t("Quitar")}</button>
              <div className="entry-grid">
                <label>{t("Tipo")}<select value={feature.featureType} onChange={(e) => updateFeature(index, { featureType: e.target.value as FeatureForm["featureType"] })}>
                  <option value="class_feature">{t("Rasgo de clase")}</option><option value="species_trait">{t(form.ruleset === "2014" ? "Rasgo racial" : "Rasgo de especie")}</option><option value="feat">{t("Dote")}</option>{form.ruleset === "2014" && <option value="background_feature">{t("Rasgo de trasfondo")}</option>}<option value="other">{t("Otro")}</option>
                </select></label>
                <label>{t("Nombre")}<input required value={feature.name} onChange={(e) => updateFeature(index, { name: e.target.value })} /></label>
                <label>{t("Origen")}<input value={feature.source} placeholder={t("Clase, especie u origen")} onChange={(e) => updateFeature(index, { source: e.target.value })} /></label>
                <label>{t("Nivel de adquisición")}<input type="number" min="1" step="1" value={feature.acquiredAtLevel} onChange={(e) => updateFeature(index, { acquiredAtLevel: e.target.value })} /></label>
                <label className="entry-notes-field">{t("Descripción")}<textarea rows={3} value={feature.description} onChange={(e) => updateFeature(index, { description: e.target.value })} /></label>
              </div>
            </fieldset>
          ))}</div>
        )}
      </section>

      <section className="form-section resource-section">
        <div className="entry-section-heading">
          <div><p className="eyebrow">{t("Aliados y organizaciones")}</p><h2>{t("Contactos importantes")}</h2></div>
          <button className="secondary-button" type="button" onClick={() => onChange("alliesOrganizations", [...form.alliesOrganizations, createEmptyAllyForm()])}>{t("Añadir contacto")}</button>
        </div>
        {form.alliesOrganizations.length === 0 ? <p className="section-hint">{t("No hay aliados ni organizaciones registrados.")}</p> : (
          <div className="entry-list">{form.alliesOrganizations.map((entry, index) => (
            <fieldset className="entry-card" key={entry.formId}>
              <legend>{t("Contacto")} {index + 1}</legend>
              <button className="remove-entry-button" type="button" onClick={() => onChange("alliesOrganizations", form.alliesOrganizations.filter((item) => item.formId !== entry.formId))}>{t("Quitar")}</button>
              <div className="entry-grid">
                <label>{t("Tipo")}<select value={entry.entryType} onChange={(e) => updateAlly(index, { entryType: e.target.value as AllyForm["entryType"] })}><option value="ally">{t("Aliado")}</option><option value="organization">{t("Organización")}</option></select></label>
                <label>{t("Nombre")}<input required value={entry.name} onChange={(e) => updateAlly(index, { name: e.target.value })} /></label>
                <label>{t("Relación")}<input value={entry.relationship} onChange={(e) => updateAlly(index, { relationship: e.target.value })} /></label>
                <label className="entry-notes-field">{t("Notas")}<textarea rows={2} value={entry.notes} onChange={(e) => updateAlly(index, { notes: e.target.value })} /></label>
              </div>
            </fieldset>
          ))}</div>
        )}
      </section>

      <section className="form-section resource-section">
        <p className="eyebrow">09 · {t("Lanzamiento de conjuros")}</p>
        <h2>{t("Registra el lanzamiento de conjuros")}</h2>
        <label>
          {t("Aptitud mágica")} <span className="optional-label">{t("Opcional")}</span>
          <select value={form.spellcastingAbility} onChange={(event) => onChange("spellcastingAbility", event.target.value as CharacterFormValues["spellcastingAbility"])}>
            <option value="">{t("Sin definir")}</option>
            {abilityScoreFields.map(({ name, label }) => <option key={name} value={name}>{t(label)}</option>)}
          </select>
        </label>
        <div className="entry-section-heading">
          <div><p className="eyebrow">{t("Espacios de conjuro")}</p><h3>{t("Espacios por nivel")}</h3></div>
          <button className="secondary-button" type="button" onClick={() => onChange("spellSlots", [...form.spellSlots, createEmptySpellSlotForm()])}>{t("Añadir nivel de espacio")}</button>
        </div>
        {form.spellSlots.length === 0 ? <p className="section-hint">{t("No hay espacios de conjuro registrados.")}</p> : (
          <div className="entry-list">{form.spellSlots.map((slot, index) => (
            <fieldset className="entry-card" key={slot.formId}>
              <legend>{t("Espacio de conjuro de nivel")} {slot.spellLevel}</legend>
              <button className="remove-entry-button" type="button" onClick={() => onChange("spellSlots", form.spellSlots.filter((entry) => entry.formId !== slot.formId))}>{t("Quitar")}</button>
              <div className="entry-grid">
                <label>{t("Nivel del conjuro")}<input type="number" min="1" max="9" step="1" required value={slot.spellLevel} onChange={(e) => updateSpellSlot(index, { spellLevel: e.target.value })} /></label>
                <label>{t("Espacios totales")}<input type="number" min="0" step="1" required value={slot.totalSlots} onChange={(e) => updateSpellSlot(index, { totalSlots: e.target.value })} /></label>
                <label>{t("Espacios gastados")}<input type="number" min="0" max={slot.totalSlots} step="1" required value={slot.expendedSlots} onChange={(e) => updateSpellSlot(index, { expendedSlots: e.target.value })} /></label>
              </div>
            </fieldset>
          ))}</div>
        )}
        <div className="entry-section-heading">
          <div><p className="eyebrow">{t("Lista de conjuros")}</p><h3>{t("Conjuros conocidos o preparados")}</h3></div>
          <button className="secondary-button" type="button" onClick={() => onChange("spells", [...form.spells, createEmptySpellForm()])}>{t("Añadir conjuro")}</button>
        </div>
        <CatalogAutocomplete
          label={t("Buscar conjuros SRD")}
          value={spellQuery}
          placeholder={t("Escribe el nombre de un conjuro…")}
          results={spellCatalog.results}
          loading={spellCatalog.loading}
          error={spellCatalog.error}
          onChange={setSpellQuery}
          onSelect={(entry) => void addCatalogSpell(entry)}
        />
        <p className="catalog-attribution">{t("Datos de referencia SRD proporcionados por D&D 5e API.")}</p>
        {spellPickError && <p className="error" role="alert">{t("No se pudo añadir ese conjuro. Inténtalo de nuevo.")}</p>}
        {form.spells.length === 0 ? <p className="section-hint">{t("No hay conjuros registrados.")}</p> : (
          <div className="entry-list">{form.spells.map((spell, index) => (
            <fieldset className="entry-card" key={spell.formId}>
              <legend>{spell.name || `${t("Conjuro")} ${index + 1}`}</legend>
              <button className="remove-entry-button" type="button" onClick={() => onChange("spells", form.spells.filter((entry) => entry.formId !== spell.formId))}>{t("Quitar")}</button>
              <div className="entry-grid">
                <label>{t("Nombre")}<input required value={spell.name} onChange={(e) => updateSpell(index, { name: e.target.value })} /></label>
                <label>{t("Nivel del conjuro")}<input type="number" min="0" max="9" step="1" required value={spell.spellLevel} onChange={(e) => updateSpell(index, { spellLevel: e.target.value })} /><span className="section-hint">{t("Usa 0 para un truco.")}</span></label>
                <label>{t("Origen")}<input value={spell.source} placeholder={t("Clase u otro origen")} onChange={(e) => updateSpell(index, { source: e.target.value })} /></label>
                <label className="checkbox-field"><input type="checkbox" checked={spell.prepared} onChange={(e) => updateSpell(index, { prepared: e.target.checked })} />{t("Preparado")}</label>
                <label className="entry-notes-field">{t("Notas")}<textarea rows={2} value={spell.notes} onChange={(e) => updateSpell(index, { notes: e.target.value })} /></label>
              </div>
            </fieldset>
          ))}</div>
        )}
      </section>

      <div className="form-actions">
        <button type="submit">{submitLabel}</button>
      </div>
    </form>
  );
}
