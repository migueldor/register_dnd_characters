import { useState, type FormEventHandler } from "react";
import { Link, useNavigate } from "react-router";
import CharacterForm from "../features/characters/CharacterForm.js";
import { useT } from "../i18n.js";
import {
  characterFormToPayload,
  emptyCharacterForm,
  type Character,
  type CharacterFormValues,
} from "../features/characters/types.js";

export default function CreateCharacterPage() {
  const t = useT();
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
        throw new Error(t("No se pudo crear el personaje. Revisa el formulario e inténtalo de nuevo."));
      }

      const character: Character = await response.json();
      navigate(`/character/${character.id}`);
    } catch (error) {
      setError(error instanceof Error ? t(error.message) : t("Algo salió mal."));
    }
  };

  return (
    <main className="page">
      <header className="page-header page-title-row">
        <div>
          <p className="eyebrow">{t("Creación de personaje")}</p>
          <h1>{t("Crear personaje")}</h1>
          <p>{t("Empieza por la identidad y la progresión; después, define las puntuaciones de característica.")}</p>
        </div>
        <Link className="back-link" to="/">{t("← Inicio")}</Link>
      </header>

      {error && <p className="error" role="alert">{error}</p>}

      <CharacterForm
        form={form}
        onChange={updateFormField}
        onSubmit={handleCreate}
        submitLabel={t("Crear personaje")}
      />
    </main>
  );
}
