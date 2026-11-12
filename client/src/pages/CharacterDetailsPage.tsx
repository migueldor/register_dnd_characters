import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import type { Character } from "../features/characters/types.js";

export default function CharacterDetailsPage() {
  const { id } = useParams();
  const [character, setCharacter] = useState<Character | null>(null);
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

        const data: Character = await response.json();
        setCharacter(data);
      } catch (error) {
        setError(error instanceof Error ? error.message : "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    void loadCharacter();
  }, [id]);

  if (loading) {
    return <main className="page"><section className="panel"><p>Loading character…</p></section></main>;
  }

  if (error || !character) {
    return (
      <main className="page">
        <p className="error" role="alert">{error || "Character not found."}</p>
        <Link className="back-link" to="/character-list">← Character list</Link>
      </main>
    );
  }

  return (
    <main className="page">
      <header className="page-title-row detail-title-row">
        <div>
          <Link className="back-link" to="/character-list">← Character list</Link>
          <p className="eyebrow">Level {character.level} · {character.experiencePoints} XP</p>
          <h1>{character.name}</h1>
          <p>{character.species} {character.characterClass}{character.subclass ? ` · ${character.subclass}` : ""}</p>
        </div>
        <Link className="primary-link" to={`/edit-character/${character.id}`}>Edit character</Link>
      </header>

      <div className="details-grid">
        <section className="panel">
          <p className="eyebrow">Identity and progression</p>
          <h2>Character details</h2>
          <dl className="detail-list">
            <div><dt>Species</dt><dd>{character.species}</dd></div>
            <div><dt>Class</dt><dd>{character.characterClass}</dd></div>
            <div><dt>Level</dt><dd>{character.level}</dd></div>
            <div><dt>Background</dt><dd>{character.background || "Not set"}</dd></div>
            <div><dt>Subclass</dt><dd>{character.subclass || "Not chosen"}</dd></div>
            <div><dt>Experience points</dt><dd>{character.experiencePoints}</dd></div>
            <div><dt>Alignment</dt><dd>{character.alignment || "Not set"}</dd></div>
          </dl>
        </section>

        <section className="panel">
          <p className="eyebrow">Ability scores</p>
          <h2>Abilities</h2>
          <dl className="ability-detail-list">
            <div><dt>Strength</dt><dd>{character.strength}</dd></div>
            <div><dt>Dexterity</dt><dd>{character.dexterity}</dd></div>
            <div><dt>Constitution</dt><dd>{character.constitution}</dd></div>
            <div><dt>Intelligence</dt><dd>{character.intelligence}</dd></div>
            <div><dt>Wisdom</dt><dd>{character.wisdom}</dd></div>
            <div><dt>Charisma</dt><dd>{character.charisma}</dd></div>
          </dl>
        </section>

        <section className="panel">
          <p className="eyebrow">Combat and resources</p>
          <h2>Combat details</h2>
          <dl className="detail-list">
            <div><dt>Armor Class</dt><dd>{character.armorClass ?? "Not set"}</dd></div>
            <div><dt>Shield in use</dt><dd>{character.shield ? "Yes" : "No"}</dd></div>
            <div>
              <dt>Hit Points (current / max)</dt>
              <dd>
                {character.currentHitPoints ?? "—"} / {character.maximumHitPoints ?? "—"}
              </dd>
            </div>
            <div><dt>Temporary HP</dt><dd>{character.temporaryHitPoints}</dd></div>
            <div><dt>Hit Die</dt><dd>{character.hitDieType ?? "Not set"}</dd></div>
            <div><dt>Hit Dice spent / max</dt><dd>{character.hitDiceSpent} / {character.level}</dd></div>
            <div><dt>Death save successes</dt><dd>{character.deathSaveSuccesses}</dd></div>
            <div><dt>Death save failures</dt><dd>{character.deathSaveFailures}</dd></div>
            <div><dt>Heroic Inspiration</dt><dd>{character.heroicInspiration ? "Available" : "No"}</dd></div>
            <div><dt>Size</dt><dd>{character.size ?? "Not set"}</dd></div>
            <div><dt>Speed</dt><dd>{character.speed === null ? "Not set" : `${character.speed} ft.`}</dd></div>
          </dl>
        </section>
      </div>
    </main>
  );
}
