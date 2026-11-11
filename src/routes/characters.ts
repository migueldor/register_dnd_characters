import { Router, type Request } from "express";
import { pool } from "../db/pool.js";
import type { CreateCharacterInput } from "../types/character.js";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, species, character_class, level, created_at
       FROM characters
       ORDER BY id`,
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Failed to fetch characters:", error);
    res.status(500).json({ error: "Failed to fetch characters" });
  }
});

router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: "Character ID must be a positive integer." });
    return;
  }

  try {
    const result = await pool.query(
      `SELECT id, name, species, character_class, level, created_at
       FROM characters
       WHERE id = $1`,
      [id],
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: "Character not found." });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Failed to fetch character:", error);
    res.status(500).json({ error: "Failed to fetch character" });
  }
});

router.post(
  "/",
  async (
    req: Request<Record<string, string>, unknown, CreateCharacterInput>,
    res,
  ) => {
    const { name, species, characterClass, level } = req.body;

    if (
      typeof name !== "string" || name.trim() === "" ||
      typeof species !== "string" || species.trim() === "" ||
      typeof characterClass !== "string" || characterClass.trim() === "" ||
      !Number.isInteger(level) || level < 1
    ) {
      res.status(400).json({
        error: "Provide name, species, characterClass, and a positive integer level.",
      });
      return;
    }

    try {
      const result = await pool.query(
        `INSERT INTO characters (name, species, character_class, level)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, species, character_class, level, created_at`,
        [name.trim(), species.trim(), characterClass.trim(), level],
      );

      res.status(201).json(result.rows[0]);
    } catch (error) {
      console.error("Failed to create character:", error);
      res.status(500).json({ error: "Failed to create character" });
    }
  },
);

router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ error: "Character ID must be a positive integer." });
    return;
  }

  try {
    const result = await pool.query(
      `DELETE FROM characters
       WHERE id = $1
       RETURNING id`,
      [id],
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: "Character not found." });
      return;
    }

    res.status(204).send();
  } catch (error) {
    console.error("Failed to delete character:", error);
    res.status(500).json({ error: "Failed to delete character" });
  }
});

export default router;