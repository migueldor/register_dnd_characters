import { Link } from "react-router";
import { useT } from "../i18n.js";

export default function LandingPage() {
  const t = useT();
  return (
    <main className="page landing-page">
      <header className="page-header landing-header">
        <p className="eyebrow">{t("Registro de aventureros")}</p>
        <h1>{t("Registro de personajes")}</h1>
        <p>{t("¿Dónde comenzará tu próxima aventura?")}</p>
      </header>

      <nav className="landing-tiles" aria-label={t("Acciones de personaje")}>
        <Link className="landing-tile create-tile" to="/create-character">
          <span className="tile-symbol" aria-hidden="true">✦</span>
          <span>
            <span className="tile-title">{t("Crear personaje nuevo")}</span>
            <span className="tile-description">{t("Crea un aventurero y completa su hoja de personaje.")}</span>
          </span>
          <span className="tile-arrow" aria-hidden="true">↗</span>
        </Link>

        <Link className="landing-tile list-tile" to="/character-list">
          <span className="tile-symbol" aria-hidden="true">▤</span>
          <span>
            <span className="tile-title">{t("Lista de personajes")}</span>
            <span className="tile-description">{t("Consulta tus personajes y abre sus fichas completas.")}</span>
          </span>
          <span className="tile-arrow" aria-hidden="true">↗</span>
        </Link>
      </nav>
    </main>
  );
}
