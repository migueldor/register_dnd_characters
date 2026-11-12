import { useState, type FormEventHandler } from "react";
import { Link, useNavigate } from "react-router";
import CharacterForm from "../features/characters/CharacterForm.js";
import {
  characterFormToPayload,
  emptyCharacterForm,
  type Character,
  type CharacterFormValues,
} from "../features/characters/types.js";

export default function CreateCharacterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState<CharacterFormValues>(emptyCharacterForm);
  const [error, setError] = useState("");

  function updateFormField<Field extends keyof CharacterFormValues>(
    field: Field,
    value: CharacterFormValues[Field],
  ) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  const handleCreate: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const response = await fetch("/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(characterFormToPayload(form)),
      });

      if (!response.ok) {
        throw new Error("Could not create character. Check the form and try again.");
      }

      const character: Character = await response.json();
      navigate(`/character/${character.id}`);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong.");
    }
  };

  return (
    <main className="page">
      <header className="page-header page-title-row">
        <div>
          <p className="eyebrow">Character creation</p>
          <h1>Create new character</h1>
          <p>Start with identity and progression, then set the ability scores.</p>
        </div>
        <Link className="back-link" to="/">← Home</Link>
      </header>

      {error && <p className="error" role="alert">{error}</p>}

      <CharacterForm
        form={form}
        onChange={updateFormField}
        onSubmit={handleCreate}
        submitLabel="Create character"
      />
    </main>
  );
}
