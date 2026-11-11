import "dotenv/config";
import express from "express";
import charactersRouter from "./routes/characters.js";

const app = express();
const port = 3000;

app.use(express.json());

app.get("/", (_req, res) => {
  res.send("D&D character app is running");
});

app.use("/characters", charactersRouter);

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});