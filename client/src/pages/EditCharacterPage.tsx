import { useEffect, useState, type FormEventHandler } from "react";
import { Link, useNavigate, useParams } from "react-router";
import CharacterForm from "../features/characters/CharacterForm.js";
import {
  characterFormToPayload,
  characterToForm,
  type Character,
  type CharacterFormValues,
} from "../features/characters/types.js";

export default function EditCharacterPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<CharacterFormValues | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCharacter() {
      if (!id) {
        setError("Character ID is missing.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/characters/${id}`);

        if (!response.ok) {
          throw new Error("Could not load this character.");
        }

        const character: Character = await response.json();
        setForm(characterToForm(character));
      } catch (error) {
        setError(error instanceof Error ? error.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    void loadCharacter();
  }, [id]);

  function updateFormField<Field extends keyof CharacterFormValues>(
    field: Field,
    value: CharacterFormValues[Field],
  ) {
    setForm((current) => current ? { ...current, [field]: value } : current);
  }

  const handleUpdate: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    setError("");

    if (!id || !form) {
      setError("Character could not be loaded.");
      return;
    }

    try {
      const response = await fetch(`/characters/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(characterFormToPayload(form)),
      });

      if (!response.ok) {
        throw new Error("Could not save changes. Check the values and try again.");
      }

      navigate(`/character/${id}`);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong.");
    }
  };

  return (
    <main className="page">
      <header className="page-title-row">
        <div>
          <Link className="back-link" to={id ? `/character/${id}` : "/character-list"}>← Back to character</Link>
          <p className="eyebrow">Character sheet</p>
          <h1>Edit character</h1>
        </div>
      </header>

      {error && <p className="error" role="alert">{error}</p>}
      {loading ? (
        <section className="panel"><p>Loading character…</p></section>
      ) : form ? (
        <CharacterForm
          form={form}
          onChange={updateFormField}
          onSubmit={handleUpdate}
          submitLabel="Save changes"
        />
      ) : (
        <section className="panel"><p>Character details aren’t available.</p></section>
      )}
    </main>
  );
}
