import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { Character } from "../features/characters/types.js";

export default function CharacterListPage() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCharacters() {
      try {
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

    void loadCharacters();
  }, []);

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(`Delete ${name}? This action cannot be undone.`)) {
      return;
    }

    setError("");

    try {
      const response = await fetch(`/characters/${id}`, { method: "DELETE" });

      if (!response.ok) {
        throw new Error("Could not delete character.");
      }

      setCharacters((current) => current.filter((character) => character.id !== id));
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong.");
    }
  }

  return (
    <main className="page">
      <header className="page-header page-title-row">
        <div>
          <p className="eyebrow">Your adventurers</p>
          <h1>Character list</h1>
          <p>Select a character to open the full sheet.</p>
        </div>
        <div className="header-actions">
          <Link className="back-link" to="/">Home</Link>
          <Link className="primary-link" to="/create-character">Create character</Link>
        </div>
      </header>

      {error && <p className="error" role="alert">{error}</p>}

      {loading ? (
        <section className="panel"><p>Loading characters…</p></section>
      ) : characters.length === 0 ? (
        <section className="panel empty-state">
          <h2>No characters yet</h2>
          <p>Create your first adventurer to see them here.</p>
          <Link className="primary-link" to="/create-character">Create new character</Link>
        </section>
      ) : (
        <ul className="character-list">
          {characters.map((character) => (
            <li className="character-card" key={character.id}>
              <Link className="character-card-link" to={`/character/${character.id}`}>
                <span className="eyebrow">Level {character.level}</span>
                <h2>{character.name}</h2>
                <p>
                  {character.species} {character.characterClass}
                </p>
                <p className="character-card-meta">
                  {character.background || "Background not set"}
                  {character.subclass ? ` · ${character.subclass}` : ""}
                </p>
                <span className="open-sheet">Open character sheet →</span>
              </Link>
              <button
                className="delete-button"
                type="button"
                onClick={() => void handleDelete(character.id, character.name)}
                aria-label={`Delete ${character.name}`}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
