import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { useT } from "../i18n.js";
import {
  abilityScoreFields,
  characterSizeLabels,
  savingThrowFields,
  skillFields,
  weaponMasteryLabels,
  type CharacterAttack,
  type Character,
} from "../features/characters/types.js";

type CatalogEquipmentDetails = {
  name?: string;
  weapon_category?: string;
  weapon_range?: string;
  category_range?: string;
  equipment_categories?: { index?: string; name?: string }[];
  damage?: { damage_dice?: string; damage_type?: { name?: string } };
  range?: { normal?: number; long?: number };
  properties?: { index?: string; name?: string }[];
  mastery?: { name?: string };
};

type CatalogSpellDetails = {
  name?: string;
  level?: number;
  range?: string;
  attack_type?: string;
  damage?: { damage_dice?: string; damage_type?: { name?: string }; damage_at_character_level?: Record<string, string> };
  damage_type?: { name?: string };
  damage_at_character_level?: Record<string, string>;
  dc?: { dc_type?: { name?: string } };
};

function normalizeEquipmentName(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().replace(/[^a-z0-9]/g, "");
}

function equippedWeaponAttack(equipment: CatalogEquipmentDetails, character: Character, itemName: string): CharacterAttack | null {
  if (!equipment.damage?.damage_dice || !equipment.damage.damage_type?.name) return null;
  const categories = equipment.equipment_categories ?? [];
  const categoryText = [equipment.weapon_category, ...categories.map((category) => `${category.index ?? ""} ${category.name ?? ""}`)].join(" ").toLocaleLowerCase();
  const category = categoryText.includes("martial") ? "martial" : categoryText.includes("simple") ? "simple" : null;
  if (!category) return null;
  const rangeText = [equipment.weapon_range, equipment.category_range, ...categories.map((category) => `${category.index ?? ""} ${category.name ?? ""}`)].join(" ").toLocaleLowerCase();
  const ranged = rangeText.includes("ranged");
  const properties = (equipment.properties ?? []).map((property) => property.name ?? property.index ?? "").filter(Boolean);
  const finesse = properties.some((property) => property.toLocaleLowerCase() === "finesse");
  const strengthMod = Math.floor((character.strength - 10) / 2);
  const dexterityMod = Math.floor((character.dexterity - 10) / 2);
  const abilityMod = finesse ? Math.max(strengthMod, dexterityMod) : ranged ? dexterityMod : strengthMod;
  const proficiencyText = character.weaponProficiencies.join("\n").toLocaleLowerCase();
  const proficient = proficiencyText.split("\n").some((entry) => entry.trim() === itemName.toLocaleLowerCase() || entry.includes(`${category} weapon`));
  const proficiencyBonus = Math.min(6, Math.floor((Math.max(1, character.level) - 1) / 4) + 2);
  const weaponRange = equipment.range?.normal === undefined
    ? ""
    : ranged && equipment.range.long !== undefined
      ? `${equipment.range.normal}/${equipment.range.long} ft.`
      : ranged ? `${equipment.range.normal} ft.` : `Melee (${equipment.range.normal} ft.)`;
  const masteryNames = ["Cleave", "Graze", "Nick", "Push", "Sap", "Slow", "Topple", "Vex"];
  const mastery = character.ruleset === "2024"
    ? masteryNames.find((name) => name.toLocaleLowerCase() === equipment.mastery?.name?.toLocaleLowerCase()) ?? null
    : null;
  return {
    id: `equipped-${normalizeEquipmentName(itemName)}`,
    attackType: "weapon",
    name: itemName,
    attackBonusOrDc: abilityMod + (proficient ? proficiencyBonus : 0),
    damage: equipment.damage.damage_dice,
    damageType: equipment.damage.damage_type.name,
    range: weaponRange,
    mastery: mastery as CharacterAttack["mastery"],
    notes: properties.join(", "),
  };
}

function cantripAttack(spell: CatalogSpellDetails, character: Character, spellName: string): CharacterAttack | null {
  if (spell.level !== 0) return null;
  const damageType = spell.damage?.damage_type?.name ?? spell.damage_type?.name;
  const damageByLevel = spell.damage?.damage_at_character_level ?? spell.damage_at_character_level;
  const levelKey = character.level >= 17 ? "17" : character.level >= 11 ? "11" : character.level >= 5 ? "5" : "1";
  const damage = damageByLevel?.[levelKey] ?? spell.damage?.damage_dice ?? "";
  const attackType = spell.attack_type?.toLocaleLowerCase() ?? "";
  const hasAttackRoll = attackType.includes("ranged") || attackType.includes("melee");
  const hasSave = Boolean(spell.dc?.dc_type?.name) || attackType.includes("save");
  return {
    id: `cantrip-${normalizeEquipmentName(spellName)}`,
    attackType: "cantrip",
    name: spellName,
    attackBonusOrDc: hasSave ? character.spellSaveDc : hasAttackRoll ? character.spellAttackBonus : null,
    damage,
    damageType: damageType ?? null,
    range: spell.range ?? null,
    mastery: null,
    notes: spell.dc?.dc_type?.name ? `Save: ${spell.dc.dc_type.name}` : null,
  };
}

function formatBonus(value: number) {
  return value >= 0 ? `+${value}` : String(value);
}

function downloadCharacterPdf(character: Character) {
  const sheet = document.querySelector<HTMLElement>(".character-sheet");
  if (!sheet) return;

  const printWindow = window.open("", "_blank");
  if (!printWindow) return;

  const stylesheetLinks = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'))
    .map((link) => `<link rel="stylesheet" href="${link.href}">`)
    .join("");
  // Vite injects imported CSS into <style> tags during development, while
  // production builds use stylesheet links. Copy both so the print window
  // always receives the same app theme and component styles.
  const inlineStyles = Array.from(document.querySelectorAll("style"))
    .map((style) => style.outerHTML)
    .join("");
  const safeTitle = character.name.replace(/[<>]/g, "");
  printWindow.document.open();
  printWindow.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${safeTitle} - D&amp;D 5e</title>${stylesheetLinks}${inlineStyles}<style>
    @page { size: A4 landscape; margin: 12mm; }
    html, body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    body { min-width: 0 !important; min-height: 0 !important; padding: 0 !important; background: var(--canvas) !important; color: var(--ink) !important; }
    .print-heading { margin-bottom: 18px; padding: 18px 22px; border: 1px solid var(--border); border-radius: 16px; background: var(--purple-soft); }
    .print-heading h1 { margin: 0 0 6px; color: var(--ink); font-size: 25pt; }
    .print-heading p { margin: 0; color: var(--muted); }
    .character-sheet { display: grid !important; gap: 20px; }
    .sheet-group { break-inside: auto; margin-bottom: 0; }
    .sheet-group-heading { break-after: avoid; }
    .sheet-group-grid { display: grid !important; grid-template-columns: repeat(12, minmax(0, 1fr)) !important; gap: 10px; }
    .panel, .sheet-entry-card { break-inside: avoid; box-shadow: none !important; }
    .sheet-group-grid > .panel { padding: 14px; }
    .proficiency-table-scroll { overflow: visible !important; }
    .proficiency-table { width: 100%; font-size: 8pt; }
    .proficiency-table th, .proficiency-table td { padding: 6px; }
    .detail-list > div, .ability-detail-list > div { gap: 8px; padding: 8px 0; }
    a { color: inherit !important; text-decoration: none !important; }
  </style></head><body><header class="print-heading"><h1>${safeTitle}</h1><p>D&amp;D 5e (${character.ruleset}) · Nivel ${character.level} · ${character.characterClass}</p></header>${sheet.innerHTML}</body></html>`);
  printWindow.addEventListener("afterprint", () => printWindow.close(), { once: true });
  printWindow.addEventListener("load", () => {
    void printWindow.document.fonts.ready.then(() => new Promise<void>((resolve) => {
      printWindow.requestAnimationFrame(() => printWindow.requestAnimationFrame(() => resolve()));
    })).then(() => {
      printWindow.focus();
      printWindow.print();
    });
  }, { once: true });
  printWindow.document.close();
}

function displayProficiency(value: string, t: (value: string) => string, ruleset: "2014" | "2024" = "2024") {
  const labels: Record<string, string> = {
    strength: "Fuerza", dexterity: "Destreza", constitution: "Constitución",
    intelligence: "Inteligencia", wisdom: "Sabiduría", charisma: "Carisma",
    light: "Ligeras", medium: "Medias", heavy: "Pesadas", shields: "Escudos",
    equipment: "Equipamiento", treasure: "Tesoro", magic_item: "Objeto mágico", ammunition: "Munición",
    class_feature: "Rasgo de clase", species_trait: ruleset === "2014" ? "Rasgo racial" : "Rasgo de especie", background_feature: "Rasgo de trasfondo", feat: "Dote", other: "Otro",
    ally: "Aliado", organization: "Organización",
  };
  if (value in labels) return t(labels[value]!);
  if (value in weaponMasteryLabels) return t(weaponMasteryLabels[value as keyof typeof weaponMasteryLabels]);
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function CharacterDetailsPage() {
  const t = useT();
  const { id } = useParams();
  const [character, setCharacter] = useState<Character | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [catalogAttacks, setCatalogAttacks] = useState<CharacterAttack[]>([]);

  useEffect(() => {
    async function loadCharacter() {
      if (!id) {
        setError(t("Falta el ID del personaje."));
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/characters/${id}`);

        if (!response.ok) {
          throw new Error(t("No se pudo cargar este personaje."));
        }

        const data: Character = await response.json();
        setCharacter(data);
      } catch (error) {
        setError(error instanceof Error ? t(error.message) : t("Algo salió mal."));
      } finally {
        setLoading(false);
      }
    }

    void loadCharacter();
  }, [id, t]);

  useEffect(() => {
    if (!character) return;
    let cancelled = false;
    const missingWeapons = character.items.filter((item) =>
      item.equipped && item.itemType === "equipment" &&
      !character.attacks.some((attack) => normalizeEquipmentName(attack.name) === normalizeEquipmentName(item.name)),
    );
    const missingCantrips = character.spells.filter((spell) => spell.spellLevel === 0 &&
      !character.attacks.some((attack) => normalizeEquipmentName(attack.name) === normalizeEquipmentName(spell.name)),
    );
    void Promise.all([
      ...missingWeapons.map(async (item) => {
      try {
        const params = new URLSearchParams({ ruleset: character.ruleset, q: item.name.replace(/[^a-z0-9]/gi, "") });
        const listResponse = await fetch(`/catalog/equipment?${params}`);
        if (!listResponse.ok) return null;
        const list = await listResponse.json() as { results?: { index: string; name: string }[] };
        const match = list.results?.find((entry) => normalizeEquipmentName(entry.name) === normalizeEquipmentName(item.name));
        if (!match) return null;
        const detailsResponse = await fetch(`/catalog/equipment/${match.index}?ruleset=${character.ruleset}`);
        if (!detailsResponse.ok) return null;
        return equippedWeaponAttack(await detailsResponse.json() as CatalogEquipmentDetails, character, item.name);
      } catch {
        return null;
      }
      }),
      ...missingCantrips.map(async (spell) => {
        try {
          const params = new URLSearchParams({ ruleset: character.ruleset, q: spell.name });
          const listResponse = await fetch(`/catalog/spells?${params}`);
          if (!listResponse.ok) return null;
          const list = await listResponse.json() as { results?: { index: string; name: string }[] };
          const match = list.results?.find((entry) => normalizeEquipmentName(entry.name) === normalizeEquipmentName(spell.name));
          if (!match) return null;
          const detailResponse = await fetch(`/catalog/spells/${match.index}?ruleset=${character.ruleset}`);
          if (!detailResponse.ok) return null;
          return cantripAttack(await detailResponse.json() as CatalogSpellDetails, character, spell.name);
        } catch {
          return null;
        }
      }),
    ]).then((attacks) => {
      if (!cancelled) setCatalogAttacks(attacks.filter((attack): attack is CharacterAttack => attack !== null));
    });
    return () => { cancelled = true; };
  }, [character]);

  if (loading) {
    return <main className="page"><section className="panel"><p>{t("Cargando personaje…")}</p></section></main>;
  }

  if (error || !character) {
    return (
      <main className="page">
        <p className="error" role="alert">{error || t("No se encontró el personaje.")}</p>
        <Link className="back-link" to="/character-list">{t("← Lista de personajes")}</Link>
      </main>
    );
  }

  const catalogAttacksByName = new Map(catalogAttacks.map((attack) => [normalizeEquipmentName(attack.name), attack]));
  const listedAttacks = [
    ...character.attacks,
    ...character.spells.filter((spell) => spell.spellLevel === 0).map((spell) => ({
      id: `cantrip-${normalizeEquipmentName(spell.name)}`,
      attackType: "cantrip" as const,
      name: spell.name,
      attackBonusOrDc: null,
      damage: null,
      damageType: null,
      range: null,
      mastery: null,
      notes: null,
    })),
    ...catalogAttacks,
  ];
  const attacks = listedAttacks.reduce<CharacterAttack[]>((result, entry) => {
    const key = normalizeEquipmentName(entry.name);
    const existingIndex = result.findIndex((attack) => normalizeEquipmentName(attack.name) === key);
    const enriched = catalogAttacksByName.get(key);
    if (existingIndex < 0) result.push(enriched ?? entry);
    else if (enriched && result[existingIndex]?.attackType === entry.attackType) result[existingIndex] = enriched;
    return result;
  }, []);

  return (
    <main className="page">
      <header className="page-title-row detail-title-row">
        <div>
          <Link className="back-link" to="/character-list">{t("← Lista de personajes")}</Link>
          <p className="eyebrow">D&D 5e ({character.ruleset}) · {t("Nivel")} {character.level} · {character.experiencePoints} {t("PX")}</p>
          <h1>{character.name}</h1>
          <p>{t(character.ruleset === "2014" ? "Raza" : "Especie")}: {character.species} · {character.characterClass}{character.subclass ? ` · ${character.subclass}` : ""}</p>
        </div>
        <div className="detail-actions">
          <button className="secondary-button" type="button" onClick={() => downloadCharacterPdf(character)}>{t("Descargar PDF")}</button>
          <Link className="primary-link" to={`/edit-character/${character.id}`}>{t("Editar personaje")}</Link>
        </div>
      </header>

      <div className="character-sheet">
        <section className="sheet-group">
          <h2 className="sheet-group-heading">{t("Identidad y progresión")}</h2>
          <div className="sheet-group-grid overview-grid">
        <section className="panel">
          <p className="eyebrow">{t("Identidad y progresión")}</p>
          <h2>{t("Datos del personaje")}</h2>
          <dl className="detail-list">
            <div><dt>{t(character.ruleset === "2014" ? "Raza" : "Especie")}</dt><dd>{character.species}</dd></div>
            <div><dt>{t("Clase")}</dt><dd>{character.characterClass}</dd></div>
            <div><dt>{t("Nivel")}</dt><dd>{character.level}</dd></div>
            <div><dt>{t("Trasfondo")}</dt><dd>{character.background || t("Sin definir")}</dd></div>
            <div><dt>{t("Subclase")}</dt><dd>{character.subclass || t("Sin elegir")}</dd></div>
            <div><dt>{t("Puntos de experiencia")}</dt><dd>{character.experiencePoints}</dd></div>
            <div><dt>{t("Alineamiento")}</dt><dd>{character.alignment || t("Sin definir")}</dd></div>
          </dl>
        </section>

        <section className="panel">
          <p className="eyebrow">{t("Puntuaciones de característica")}</p>
          <h2>{t("Características")}</h2>
          <dl className="ability-detail-list">
            {abilityScoreFields.map(({ name, label }) => (
              <div key={name}><dt>{t(label)}</dt><dd>{character[name]} <span className="derived-value">({formatBonus(character.abilityModifiers[name])})</span></dd></div>
            ))}
          </dl>
        </section>

        <section className="panel">
          <p className="eyebrow">{t("Valores calculados")}</p>
          <h2>{t("Resumen")}</h2>
          <dl className="detail-list">
            <div><dt>{t("Bonificador por competencia")}</dt><dd>{formatBonus(character.proficiencyBonus)}</dd></div>
            <div><dt>{t("Bonificador de iniciativa")}</dt><dd>{formatBonus(character.initiative)}</dd></div>
            <div><dt>{t("Percepción pasiva")}</dt><dd>{character.passivePerception}</dd></div>
          </dl>
        </section>

        <section className="panel">
          <p className="eyebrow">{t("Combate y recursos")}</p>
          <h2>{t("Datos de combate")}</h2>
          <dl className="detail-list">
            <div><dt>{t("Clase de Armadura")}</dt><dd>{character.armorClass ?? t("Sin definir")}</dd></div>
            <div><dt>{t("Escudo equipado")}</dt><dd>{character.shield ? t("Sí") : t("No")}</dd></div>
            <div>
              <dt>{t("Puntos de golpe (actuales / máximos)")}</dt>
              <dd>
                {character.currentHitPoints ?? "—"} / {character.maximumHitPoints ?? "—"}
              </dd>
            </div>
            <div><dt>{t("PG temporales")}</dt><dd>{character.temporaryHitPoints}</dd></div>
            <div><dt>{t("Dado de golpe")}</dt><dd>{character.hitDieType ?? t("Sin definir")}</dd></div>
            <div><dt>{t("Dados de golpe gastados / total")}</dt><dd>{character.hitDiceSpent} / {character.level}</dd></div>
            <div><dt>{t("Éxitos en salvaciones contra muerte")}</dt><dd>{character.deathSaveSuccesses}</dd></div>
            <div><dt>{t("Fallos en salvaciones contra muerte")}</dt><dd>{character.deathSaveFailures}</dd></div>
            <div><dt>{t(character.ruleset === "2014" ? "Inspiración" : "Inspiración heroica")}</dt><dd>{character.heroicInspiration ? t("Disponible") : t("No")}</dd></div>
            <div><dt>{t("Tamaño")}</dt><dd>{character.size ? t(characterSizeLabels[character.size]) : t("Sin definir")}</dd></div>
            <div><dt>{t("Velocidad")}</dt><dd>{character.speed === null ? t("Sin definir") : `${character.speed} ${t("pies")}`}</dd></div>
          </dl>
        </section>
          </div>
        </section>

        <section className="sheet-group">
          <h2 className="sheet-group-heading">{t("Competencias")}</h2>
          <div className="sheet-group-grid proficiency-grid">
        <section className="panel">
          <p className="eyebrow">{t("Competencias")}</p>
          <h2>{t("Tiradas de salvación")}</h2>
          <div className="proficiency-table-scroll">
            <table className="proficiency-table">
              <thead>
                <tr>
                  <th scope="col">{t("Competencia")}</th>
                  <th scope="col">{t("Bonificador")}</th>
                  <th scope="col">{t("Estado")}</th>
                </tr>
              </thead>
              <tbody>
                {savingThrowFields.map(({ name, label }) => {
                  const proficient = character.savingThrowProficiencies.includes(name);
                  return <tr key={`save-${name}`}>
                    <th scope="row">{t(label)}</th>
                    <td>{formatBonus(character.savingThrowBonuses[name])}</td>
                    <td>{proficient ? t("Competente") : t("Sin competencia")}</td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <p className="eyebrow">{t("Competencias")}</p>
          <h2>{t("Habilidades")}</h2>
          <div className="proficiency-table-scroll">
            <table className="proficiency-table">
              <thead>
                <tr>
                  <th scope="col">{t("Competencia")}</th>
                  <th scope="col">{t("Bonificador")}</th>
                  <th scope="col">{t("Estado")}</th>
                </tr>
              </thead>
              <tbody>
                {skillFields.map(({ name, label }) => {
                  const proficient = character.skillProficiencies.includes(name);
                  return <tr key={`skill-${name}`}>
                    <th scope="row">{t(label)}</th>
                    <td>{formatBonus(character.skillBonuses[name])}</td>
                    <td>{proficient ? t("Competente") : t("Sin competencia")}</td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <p className="eyebrow">{t("Competencias")}</p>
          <h2>{t("Entrenamiento e idiomas")}</h2>
          <div className="proficiency-table-scroll">
            <table className="proficiency-table">
              <thead>
                <tr>
                  <th scope="col">{t("Tipo")}</th>
                  <th scope="col">{t("Competencia")}</th>
                  <th scope="col">{t("Bonificador")}</th>
                  <th scope="col">{t("Estado")}</th>
                </tr>
              </thead>
              <tbody>
                {[
                  [character.ruleset === "2014" ? "Competencias con armaduras" : "Entrenamiento con armaduras", character.armorTraining.map((value) => displayProficiency(value, t, character.ruleset))],
                  ["Armas", character.weaponProficiencies],
                  ["Herramientas", character.toolProficiencies],
                  ["Idiomas", character.languages],
                ].flatMap(([kind, values]) => {
                  const entries = values as string[];
                  return (entries.length ? entries : [t("No hay datos registrados")]).map((value) => (
                    <tr key={`${kind}-${value}`}>
                      <th scope="row">{t(kind as string)}</th>
                      <td>{value}</td>
                      <td>—</td>
                      <td>{entries.length ? t("Registrado") : "—"}</td>
                    </tr>
                  ));
                })}
              </tbody>
            </table>
          </div>
        </section>
          </div>
        </section>

        <section className="sheet-group">
          <h2 className="sheet-group-heading">{t("Equipo y tesoros")}</h2>
          <div className="sheet-group-grid resources-grid">
        <section className="panel">
          <p className="eyebrow">{t("Monedas")}</p>
          <h2>{t("Monedero")}</h2>
          <dl className="detail-list">
            <div><dt>{t("Cobre (PC)")}</dt><dd>{character.copperPieces}</dd></div>
            <div><dt>{t("Plata (PP)")}</dt><dd>{character.silverPieces}</dd></div>
            <div><dt>{t("Electro (PE)")}</dt><dd>{character.electrumPieces}</dd></div>
            <div><dt>{t("Oro (PO)")}</dt><dd>{character.goldPieces}</dd></div>
            <div><dt>{t("Platino (PPT)")}</dt><dd>{character.platinumPieces}</dd></div>
          </dl>
        </section>

        <section className="panel">
          <p className="eyebrow">{t("Ataques")}</p>
          <h2>{t("Armas y trucos de daño")}</h2>
          {attacks.length === 0 ? (
            <p className="section-hint">{t("No hay ataques registrados.")}</p>
          ) : (
            <ul className="sheet-entry-list">
              {attacks.map((attack) => (
                <li className="sheet-entry-card" key={attack.id}>
                  <div className="sheet-entry-title">
                    <h3>{attack.name}</h3>
                    <span>{t(attack.attackType === "cantrip" ? "Truco de daño" : "Arma")}</span>
                  </div>
                  <p>
                    {attack.attackBonusOrDc === null ? t("Sin bonificador / CD") : `${t("Bonificador / CD")} ${attack.attackBonusOrDc}`}
                    {attack.damage ? ` · ${attack.damage}` : ""}
                    {attack.damageType ? ` ${attack.damageType}` : ""}
                  </p>
                  {(attack.range || attack.mastery || attack.notes) && (
                    <p className="sheet-entry-meta">
                      {[attack.range, attack.mastery ? displayProficiency(attack.mastery, t) : null, attack.notes].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <p className="eyebrow">{t("Equipo")}</p>
          <h2>{t("Equipo y tesoros")}</h2>
          {character.items.length === 0 ? (
            <p className="section-hint">{t("No hay objetos registrados.")}</p>
          ) : (
            <ul className="sheet-entry-list">
              {character.items.map((item) => (
                <li className="sheet-entry-card" key={item.id}>
                  <div className="sheet-entry-title">
                    <h3>{item.name}</h3>
                    <span>×{item.quantity}</span>
                  </div>
                  <p className="sheet-entry-meta">
                    {displayProficiency(item.itemType, t)}
                    {item.equipped ? ` · ${t("Equipado")}` : ""}
                    {item.attuned ? ` · ${t("Sintonizado")}` : item.requiresAttunement ? ` · ${t("Requiere sintonización")}` : ""}
                  </p>
                  <p className="sheet-entry-meta">
                    {item.weight === null ? "" : `${item.weight} ${t("libras")}`}
                    {item.valueCopper === null ? "" : `${item.weight === null ? "" : " · "}${item.valueCopper} PC`}
                  </p>
                  {item.description && <p>{item.description}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>
          </div>
        </section>

        <section className="sheet-group">
          <h2 className="sheet-group-heading">{t("Rasgos e historia")}</h2>
          <div className="sheet-group-grid story-grid">
        <section className="panel">
          <p className="eyebrow">{t("Rasgos e historia")}</p>
          <h2>{t("Historia del personaje")}</h2>
          <dl className="detail-list">
            {([
              ["Aspecto", character.appearance], ["Historia personal", character.backstory],
              ["Rasgos de personalidad", character.personalityTraits], ["Ideales", character.ideals],
              ["Vínculos", character.bonds], ["Defectos", character.flaws],
            ] as const).map(([label, value]) => <div key={label}><dt>{t(label)}</dt><dd>{value || t("Sin registrar")}</dd></div>)}
          </dl>
        </section>

        <section className="panel">
          <p className="eyebrow">{t("Rasgos y dotes")}</p>
          <h2>{t("Rasgos y capacidades")}</h2>
          {character.features.length === 0 ? <p className="section-hint">{t("No hay rasgos registrados.")}</p> : (
            <ul className="sheet-entry-list">{character.features.map((feature) => (
              <li className="sheet-entry-card" key={feature.id}>
                <div className="sheet-entry-title"><h3>{feature.name}</h3><span>{displayProficiency(feature.featureType, t, character.ruleset)}</span></div>
                {(feature.source || feature.acquiredAtLevel !== null) && <p className="sheet-entry-meta">{[feature.source, feature.acquiredAtLevel === null ? null : `${t("Nivel")} ${feature.acquiredAtLevel}`].filter(Boolean).join(" · ")}</p>}
                {feature.description && <p>{feature.description}</p>}
              </li>
            ))}</ul>
          )}
        </section>

        <section className="panel">
          <p className="eyebrow">{t("Aliados y organizaciones")}</p>
          <h2>{t("Contactos importantes")}</h2>
          {character.alliesOrganizations.length === 0 ? <p className="section-hint">{t("No hay contactos registrados.")}</p> : (
            <ul className="sheet-entry-list">{character.alliesOrganizations.map((entry) => (
              <li className="sheet-entry-card" key={entry.id}>
                <div className="sheet-entry-title"><h3>{entry.name}</h3><span>{displayProficiency(entry.entryType, t)}</span></div>
                {entry.relationship && <p className="sheet-entry-meta">{entry.relationship}</p>}
                {entry.notes && <p>{entry.notes}</p>}
              </li>
            ))}</ul>
          )}
        </section>
          </div>
        </section>

        <section className="panel">
          <p className="eyebrow">{t("Lanzamiento de conjuros")}</p>
          <h2>{t("Espacios de conjuro")}</h2>
          <dl className="detail-list">
            <div><dt>{t("Aptitud mágica")}</dt><dd>{character.spellcastingAbility ? displayProficiency(character.spellcastingAbility, t) : t("Sin definir")}</dd></div>
            <div><dt>{t("CD de salvación de conjuros")}</dt><dd>{character.spellSaveDc ?? t("No disponible")}</dd></div>
            <div><dt>{t("Bonificador de ataque con conjuros")}</dt><dd>{character.spellAttackBonus === null ? t("No disponible") : formatBonus(character.spellAttackBonus)}</dd></div>
          </dl>
          {character.spellSlots.length === 0 ? <p className="section-hint">{t("No hay espacios de conjuro registrados.")}</p> : (
            <ul className="sheet-entry-list">{character.spellSlots.map((slot) => (
              <li className="sheet-entry-card" key={slot.id}>
                <div className="sheet-entry-title"><h3>{t("Nivel")} {slot.spellLevel}</h3><span>{slot.totalSlots - slot.expendedSlots} {t("disponibles")} / {slot.totalSlots} {t("en total")}</span></div>
                <p className="sheet-entry-meta">{slot.expendedSlots} {t("gastados")}</p>
              </li>
            ))}</ul>
          )}
          <h2 className="spell-list-heading">{t("Conjuros")}</h2>
          {character.spells.length === 0 ? <p className="section-hint">{t("No hay conjuros registrados.")}</p> : (
            <ul className="sheet-entry-list">{character.spells.map((spell) => (
              <li className="sheet-entry-card" key={spell.id}>
                <div className="sheet-entry-title"><h3>{spell.name}</h3><span>{spell.spellLevel === 0 ? t("Truco") : `${t("Nivel")} ${spell.spellLevel}`}{spell.prepared ? ` · ${t("Preparado")}` : ""}</span></div>
                {spell.source && <p className="sheet-entry-meta">{spell.source}</p>}
                {spell.notes && <p>{spell.notes}</p>}
              </li>
            ))}</ul>
          )}
        </section>
      </div>
    </main>
  );
}
