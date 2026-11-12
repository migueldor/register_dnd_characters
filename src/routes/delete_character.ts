import { Router } from "express";
import { pool } from "../db/pool.js";
import { characterIdSchema } from "../schemas/character.js";

const router = Router();

router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  const parsedId = characterIdSchema.safeParse(id);

  if (!parsedId.success) {
    res.status(400).json({
      error: "Invalid character ID.",
      details: parsedId.error.issues,
    });
    return;
  }

  try {
    const result = await pool.query<{ parsedId: string }>(
      `DELETE FROM characters
       WHERE id = $1
       RETURNING id::text AS id`,
      [parsedId.data],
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