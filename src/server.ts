import "dotenv/config";
import express from "express";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import getCharactersRouter from "./routes/get_characters.js";
import getCharacterByIdRouter from "./routes/get_character_by_id.js";
import postCharacterRouter from "./routes/post_character.js";
import deleteCharacterRouter from "./routes/delete_character.js";
import patchCharacterRouter from "./routes/patch_character.js";
import catalogRouter from "./routes/catalog.js";

const app = express();
const port = Number(process.env.PORT) || 3000;
const clientDistPath = fileURLToPath(new URL("../client/dist/", import.meta.url));

app.use(express.json());

app.use("/characters", getCharactersRouter);
app.use("/characters", getCharacterByIdRouter);
app.use("/characters", postCharacterRouter);
app.use("/characters", deleteCharacterRouter);
app.use("/characters", patchCharacterRouter);
app.use("/catalog", catalogRouter);

app.get("/healthz", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

if (existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get(/.*/, (_req, res) => {
    res.sendFile(fileURLToPath(new URL("../client/dist/index.html", import.meta.url)));
  });
} else {
  app.get("/", (_req, res) => {
    res.send("D&D character app API is running. Build the client to serve the web app.");
  });
}

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
