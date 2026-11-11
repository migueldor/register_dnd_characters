import express from "express";

const app = express();
const port = 3000;

app.use(express.json());

app.get("/", (_req, res) => {
  res.send("D&D character app is running");
});

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});
