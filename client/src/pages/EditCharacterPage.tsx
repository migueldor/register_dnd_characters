import { useEffect, useState, type FormEventHandler } from "react";
import { Link, useNavigate, useParams } from "react-router";
import CharacterForm from "../features/characters/CharacterForm.js";
import { useT } from "../i18n.js";
import {
  characterFormToPayload,
  characterToForm,
  type Character,
  type CharacterFormValues,
} from "../features/characters/types.js";

export default function EditCharacterPage() {
  const t = useT();
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<CharacterFormValues | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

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

        const character: Character = await response.json();
        setForm(characterToForm(character));
      } catch (error) {
        setError(error instanceof Error ? t(error.message) : t("Algo salió mal."));
      } finally {
        setLoading(false);
      }
    }

    void loadCharacter();
  }, [id, t]);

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
      setError(t("No se pudo cargar el personaje."));
      return;
    }

    try {
      const response = await fetch(`/characters/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(characterFormToPayload(form)),
      });

      if (!response.ok) {
        throw new Error(t("No se pudieron guardar los cambios. Revisa los valores e inténtalo de nuevo."));
      }

      navigate(`/character/${id}`);
    } catch (error) {
      setError(error instanceof Error ? t(error.message) : t("Algo salió mal."));
    }
  };

  return (
    <main className="page">
      <header className="page-title-row">
        <div>
          <Link className="back-link" to={id ? `/character/${id}` : "/character-list"}>{t("← Volver al personaje")}</Link>
          <p className="eyebrow">{t("Hoja de personaje")}</p>
          <h1>{t("Editar personaje")}</h1>
        </div>
      </header>

      {error && <p className="error" role="alert">{error}</p>}
      {loading ? (
        <section className="panel"><p>{t("Cargando personaje…")}</p></section>
      ) : form ? (
        <CharacterForm
          form={form}
          onChange={updateFormField}
          onSubmit={handleUpdate}
          submitLabel={t("Guardar cambios")}
        />
      ) : (
        <section className="panel"><p>{t("Los datos del personaje no están disponibles.")}</p></section>
      )}
    </main>
  );
}
