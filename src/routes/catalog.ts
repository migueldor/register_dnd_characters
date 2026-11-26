import { Router } from "express";

const router = Router();
const allowedResources = new Set([
  "spells", "equipment", "magic-items", "classes", "backgrounds",
  "races", "species", "subclasses",
]);
const catalogCache = new Map<string, { expiresAt: number; results: CatalogEntry[] }>();
const cacheLifetimeMs = 30 * 60 * 1000;

type CatalogEntry = { index: string; name: string; url: string };

function getRuleset(value: unknown): "2014" | "2024" | null {
  return value === "2014" || value === "2024" ? value : null;
}

async function getCatalog(ruleset: "2014" | "2024", resource: string) {
  const key = `${ruleset}:${resource}`;
  const cached = catalogCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.results;

  const response = await fetch(`https://www.dnd5eapi.co/api/${ruleset}/${resource}`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Catalog request failed with status ${response.status}.`);

  const payload = await response.json() as { results?: CatalogEntry[] };
  const results = Array.isArray(payload.results) ? payload.results : [];
  catalogCache.set(key, { expiresAt: Date.now() + cacheLifetimeMs, results });
  return results;
}

router.get("/:resource", async (req, res) => {
  const { resource } = req.params;
  const ruleset = getRuleset(req.query.ruleset);
  const query = typeof req.query.q === "string" ? req.query.q.trim().toLocaleLowerCase() : "";

  if (!allowedResources.has(resource)) {
    res.status(404).json({ error: "Catalog resource not found." });
    return;
  }
  if (!ruleset) {
    res.status(400).json({ error: "Ruleset must be 2014 or 2024." });
    return;
  }
  if (query.length < 2) {
    res.json({ results: [] });
    return;
  }

  try {
    const results = await getCatalog(ruleset, resource);
    const matching = results.filter((entry) =>
      `${entry.name} ${entry.index}`.toLocaleLowerCase().includes(query),
    );
    res.json({ results: matching.slice(0, 20) });
  } catch (error) {
    console.error("Failed to fetch SRD catalog:", error);
    res.status(502).json({ error: "Could not load the SRD catalog." });
  }
});

router.get("/:resource/:index", async (req, res) => {
  const { resource, index } = req.params;
  const ruleset = getRuleset(req.query.ruleset);
  if (!allowedResources.has(resource)) {
    res.status(404).json({ error: "Catalog resource not found." });
    return;
  }
  if (!ruleset) {
    res.status(400).json({ error: "Ruleset must be 2014 or 2024." });
    return;
  }
  if (!/^[a-z0-9-]+$/.test(index)) {
    res.status(400).json({ error: "Invalid catalog index." });
    return;
  }

  try {
    const response = await fetch(`https://www.dnd5eapi.co/api/${ruleset}/${resource}/${index}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(10_000),
    });
    if (response.status === 404) {
      res.status(404).json({ error: "Catalog entry not found." });
      return;
    }
    if (!response.ok) throw new Error(`Catalog request failed with status ${response.status}.`);
    res.json(await response.json());
  } catch (error) {
    console.error("Failed to fetch SRD catalog entry:", error);
    res.status(502).json({ error: "Could not load the SRD catalog entry." });
  }
});

export default router;
