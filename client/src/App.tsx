import { useEffect, useState, type FormEvent } from "react";
import "./App.css";

type Character = {
  id: string;
  name: string;
  species: string;
  character_class: string;
  level: number;
  created_at: string;
};

type CharacterForm = {
  name: string;
  species: string;
  characterClass: string;
  level: string;
};

const emptyForm: CharacterForm = {
  name: "",
  species: "",
  characterClass: "",
  level: "1",
};

function App() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [form, setForm] = useState<CharacterForm>(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadCharacters() {
    try {
      setError("");
      const response = await fetch("/characters");

      if (!response.ok) {
        throw new Error("Could not load characters.");
      }

      const data: Character[] = await response.json();
      setCharacters(data);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadCharacters();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    try {
      const response = await fetch("/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          level: Number(form.level),
        }),
      });

      if (!response.ok) {
        throw new Error("Could not create character. Check the form and try again.");
      }

      const createdCharacter: Character = await response.json();
      setCharacters((current) => [createdCharacter, ...current]);
      setForm(emptyForm);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong.");
    }
  }

  async function handleDelete(id: string) {
    setError("");

    try {
      const response = await fetch(`/characters/${id}`, { method: "DELETE" });

      if (!response.ok) {
        throw new Error("Could not delete character.");
      }

      setCharacters((current) =>
        current.filter((character) => character.id !== id),
      );
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong.");
    }
  }

  return (
    <main className="page">
      <header className="page-header">
        <p className="eyebrow">Adventurer registry</p>
        <h1>Character Ledger</h1>
        <p>Create characters and keep their details close at hand.</p>
      </header>

      {error && <p className="error" role="alert">{error}</p>}

      <div className="columns">
        <section className="panel">
          <h2>New character</h2>

          <form onSubmit={handleSubmit}>
            <label>
              Name
              <input
                required
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
              />
            </label>

            <label>
              Species
              <input
                required
                value={form.species}
                onChange={(event) =>
                  setForm({ ...form, species: event.target.value })
                }
              />
            </label>

            <label>
              Class
              <input
                required
                value={form.characterClass}
                onChange={(event) =>
                  setForm({ ...form, characterClass: event.target.value })
                }
              />
            </label>

            <label>
              Level
              <input
                required
                type="number"
                min="1"
                step="1"
                value={form.level}
                onChange={(event) =>
                  setForm({ ...form, level: event.target.value })
                }
              />
            </label>

            <button type="submit">Add character</button>
          </form>
        </section>

        <section className="panel">
          <h2>Characters</h2>

          {loading ? (
            <p>Loading characters…</p>
          ) : characters.length === 0 ? (
            <p>No characters yet. Add your first adventurer.</p>
          ) : (
            <ul className="character-list">
              {characters.map((character) => (
                <li className="character-card" key={character.id}>
                  <div>
                    <h3>{character.name}</h3>
                    <p>
                      Level {character.level} {character.species}{" "}
                      {character.character_class}
                    </p>
                  </div>
                  <button
                    className="delete-button"
                    type="button"
                    onClick={() => void handleDelete(character.id)}
                    aria-label={`Delete ${character.name}`}
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

export default App;