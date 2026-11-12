import { Router } from "express";
import { pool } from "../db/pool.js";

const router = Router();

router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  if (
    !/^[1-9]\d*$/.test(id) ||
    BigInt(id) > 9_223_372_036_854_775_807n
  ) {
    res.status(400).json({ error: "Character ID must be a positive integer." });
    return;
  }

  try {
    const result = await pool.query<{ id: string }>(
      `DELETE FROM characters
       WHERE id = $1
       RETURNING id::text AS id`,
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