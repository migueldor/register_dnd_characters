import "dotenv/config";
import express from "express";
import getCharactersRouter from "./routes/get_characters.js";
import getCharacterByIdRouter from "./routes/get_character_by_id.js";
import postCharacterRouter from "./routes/post_character.js";
import deleteCharacterRouter from "./routes/delete_character.js";
import patchCharacterRouter from "./routes/patch_character.js";

const app = express();
const port = 3000;

app.use(express.json());

app.get("/", (_req, res) => {
  res.send("D&D character app is running");
});

app.use("/characters", getCharactersRouter);
app.use("/characters", getCharacterByIdRouter);
app.use("/characters", postCharacterRouter);
app.use("/characters", deleteCharacterRouter);
app.use("/characters", patchCharacterRouter);

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});