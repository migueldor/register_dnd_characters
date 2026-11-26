import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { Character } from "../features/characters/types.js";
import { useT } from "../i18n.js";

export default function CharacterListPage() {
  const t = useT();
  const [characters, setCharacters] = useState<Character[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCharacters() {
      try {
        const response = await fetch("/characters");

        if (!response.ok) {
          throw new Error(t("No se pudieron cargar los personajes."));
        }

        const data: Character[] = await response.json();
        setCharacters(data);
      } catch (error) {
        setError(error instanceof Error ? t(error.message) : t("Algo salió mal."));
      } finally {
        setLoading(false);
      }
    }

    void loadCharacters();
  }, [t]);

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(t("¿Eliminar a {name}? Esta acción no se puede deshacer.").replace("{name}", name))) {
      return;
    }

    setError("");

    try {
      const response = await fetch(`/characters/${id}`, { method: "DELETE" });

      if (!response.ok) {
        throw new Error(t("No se pudo eliminar el personaje."));
      }

      setCharacters((current) => current.filter((character) => character.id !== id));
    } catch (error) {
      setError(error instanceof Error ? t(error.message) : t("Algo salió mal."));
    }
  }

  return (
    <main className="page">
      <header className="page-header page-title-row">
        <div>
          <p className="eyebrow">{t("Tus aventureros")}</p>
          <h1>{t("Lista de personajes")}</h1>
          <p>{t("Selecciona un personaje para abrir su ficha completa.")}</p>
        </div>
        <div className="header-actions">
          <Link className="back-link" to="/">{t("Inicio")}</Link>
          <Link className="primary-link" to="/create-character">{t("Crear personaje")}</Link>
        </div>
      </header>

      {error && <p className="error" role="alert">{error}</p>}

      {loading ? (
        <section className="panel"><p>{t("Cargando personajes…")}</p></section>
      ) : characters.length === 0 ? (
        <section className="panel empty-state">
          <h2>{t("Aún no hay personajes")}</h2>
          <p>{t("Crea tu primer aventurero para verlo aquí.")}</p>
          <Link className="primary-link" to="/create-character">{t("Crear personaje")}</Link>
        </section>
      ) : (
        <ul className="character-list">
          {characters.map((character) => (
            <li className="character-card" key={character.id}>
              <Link className="character-card-link" to={`/character/${character.id}`}>
                <span className="eyebrow">{t("Nivel")} {character.level}</span>
                <h2>{character.name}</h2>
                <p>
                  {t(character.ruleset === "2014" ? "Raza" : "Especie")}: {character.species} · {character.characterClass}
                </p>
                <p className="character-card-meta">
                  {character.background || t("Trasfondo sin definir")}
                  {character.subclass ? ` · ${character.subclass}` : ""}
                </p>
                <span className="open-sheet">{t("Abrir ficha del personaje →")}</span>
              </Link>
              <button
                className="delete-button"
                type="button"
                onClick={() => void handleDelete(character.id, character.name)}
                aria-label={`${t("Eliminar")} ${character.name}`}
              >
                {t("Eliminar")}
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
