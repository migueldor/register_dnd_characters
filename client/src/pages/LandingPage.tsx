import { Link } from "react-router";

export default function LandingPage() {
  return (
    <main className="page landing-page">
      <header className="page-header landing-header">
        <p className="eyebrow">Adventurer registry</p>
        <h1>Character Ledger</h1>
        <p>Where will your next adventure begin?</p>
      </header>

      <nav className="landing-tiles" aria-label="Character actions">
        <Link className="landing-tile create-tile" to="/create-character">
          <span className="tile-symbol" aria-hidden="true">✦</span>
          <span>
            <span className="tile-title">Create new character</span>
            <span className="tile-description">
              Build a new adventurer and fill in their character sheet.
            </span>
          </span>
          <span className="tile-arrow" aria-hidden="true">↗</span>
        </Link>

        <Link className="landing-tile list-tile" to="/character-list">
          <span className="tile-symbol" aria-hidden="true">▤</span>
          <span>
            <span className="tile-title">Character list</span>
            <span className="tile-description">
              Browse your characters and open their full details.
            </span>
          </span>
          <span className="tile-arrow" aria-hidden="true">↗</span>
        </Link>
      </nav>
    </main>
  );
}
