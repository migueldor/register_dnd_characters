import type { FormEventHandler } from "react";
import {
  abilityScoreFields,
  type CharacterFormValues,
} from "./types.js";

type CharacterFormProps = {
  form: CharacterFormValues;
  onChange: (field: keyof CharacterFormValues, value: string) => void;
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

      <div className="form-actions">
        <button type="submit">{submitLabel}</button>
      </div>
    </form>
  );
}
