import type { FormEventHandler } from "react";
import {
  abilityScoreFields,
  characterSizes,
  hitDieTypes,
  type CharacterFormValues,
} from "./types.js";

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
  return (
    <form className="character-form" onSubmit={onSubmit}>
      <section className="form-section">
        <p className="eyebrow">01 · Identity and progression</p>
        <h2>Who is your character?</h2>

        <label>
          Character name
          <input
            required
            value={form.name}
            onChange={(event) => onChange("name", event.target.value)}
          />
        </label>

        <label>
          Species
          <input
            required
            value={form.species}
            onChange={(event) => onChange("species", event.target.value)}
          />
        </label>

        <label>
          Class
          <input
            required
            value={form.characterClass}
            onChange={(event) => onChange("characterClass", event.target.value)}
          />
        </label>

        <div className="form-field-row">
          <label>
            Level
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
            Experience points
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

        <label>
          Background
          <input
            required
            value={form.background}
            onChange={(event) => onChange("background", event.target.value)}
          />
        </label>

        <label>
          Subclass <span className="optional-label">Optional</span>
          <input
            value={form.subclass}
            onChange={(event) => onChange("subclass", event.target.value)}
          />
        </label>

        <label>
          Alignment <span className="optional-label">Optional</span>
          <input
            value={form.alignment}
            onChange={(event) => onChange("alignment", event.target.value)}
          />
        </label>
      </section>

      <section className="form-section">
        <p className="eyebrow">02 · Ability scores</p>
        <h2>Set the six abilities</h2>
        <p className="section-hint">
          Enter a positive whole number for each ability.
        </p>

        <div className="ability-score-grid">
          {abilityScoreFields.map(({ name, label }) => (
            <label key={name}>
              {label}
              <input
                required
                type="number"
                min="1"
                step="1"
                value={form[name]}
                onChange={(event) => onChange(name, event.target.value)}
              />
            </label>
          ))}
        </div>
      </section>

      <section className="form-section resource-section">
        <p className="eyebrow">03 · Combat and resources</p>
        <h2>Track the essentials</h2>

        <div className="resource-field-grid">
          <label>
            Armor Class <span className="optional-label">Optional</span>
            <input
              type="number"
              min="1"
              step="1"
              value={form.armorClass}
              onChange={(event) => onChange("armorClass", event.target.value)}
            />
          </label>
          <label>
            Size <span className="optional-label">Optional</span>
            <select
              value={form.size}
              onChange={(event) =>
                onChange("size", event.target.value as CharacterFormValues["size"])
              }
            >
              <option value="">Not set</option>
              {characterSizes.map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </label>
          <label>
            Speed (feet) <span className="optional-label">Optional</span>
            <input
              type="number"
              min="0"
              step="1"
              value={form.speed}
              onChange={(event) => onChange("speed", event.target.value)}
            />
          </label>
          <label>
            Current HP <span className="optional-label">Optional</span>
            <input
              type="number"
              min="0"
              step="1"
              value={form.currentHitPoints}
              onChange={(event) => onChange("currentHitPoints", event.target.value)}
            />
          </label>
          <label>
            Maximum HP <span className="optional-label">Optional</span>
            <input
              type="number"
              min="1"
              step="1"
              value={form.maximumHitPoints}
              onChange={(event) => onChange("maximumHitPoints", event.target.value)}
            />
          </label>
          <label>
            Temporary HP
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
            Hit Die <span className="optional-label">Optional</span>
            <select
              value={form.hitDieType}
              onChange={(event) =>
                onChange(
                  "hitDieType",
                  event.target.value as CharacterFormValues["hitDieType"],
                )
              }
            >
              <option value="">Not set</option>
              {hitDieTypes.map((die) => (
                <option key={die} value={die}>{die}</option>
              ))}
            </select>
          </label>
          <label>
            Hit Dice spent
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
            Death save successes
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
            Death save failures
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
              onChange={(event) => onChange("shield", event.target.checked)}
            />
            Shield in use
          </label>
          <label className="checkbox-field">
            <input
              type="checkbox"
              checked={form.heroicInspiration}
              onChange={(event) => onChange("heroicInspiration", event.target.checked)}
            />
            Heroic Inspiration
          </label>
        </div>
      </section>

      <div className="form-actions">
        <button type="submit">{submitLabel}</button>
      </div>
    </form>
  );
}
