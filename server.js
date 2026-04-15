const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const dataDir = path.join(__dirname, "data");
const dataFile = path.join(dataDir, "votes.json");

const defaultState = {
  title: "Sistema de votacion",
  options: ["Opcion A", "Opcion B", "Opcion C"],
  votes: [],
};

function ensureDataFile() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify(defaultState, null, 2), "utf8");
  }
}

function readState() {
  ensureDataFile();
  return JSON.parse(fs.readFileSync(dataFile, "utf8"));
}

function writeState(state) {
  fs.writeFileSync(dataFile, JSON.stringify(state, null, 2), "utf8");
}

function buildResults(state) {
  return state.options.map((option) => {
    const total = state.votes.filter((vote) => vote.option === option).length;
    return { option, total };
  });
}

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/poll", (_req, res) => {
  const state = readState();
  res.json({
    title: state.title,
    options: state.options,
    totalVotes: state.votes.length,
    results: buildResults(state),
  });
});

app.post("/api/vote", (req, res) => {
  const { voterName, option } = req.body ?? {};
  const normalizedVoterName = String(voterName ?? "").trim();
  const normalizedOption = String(option ?? "").trim();

  if (!normalizedVoterName || !normalizedOption) {
    return res.status(400).json({
      message: "Debes indicar tu nombre y una opcion valida.",
    });
  }

  const state = readState();

  if (!state.options.includes(normalizedOption)) {
    return res.status(400).json({
      message: "La opcion seleccionada no existe.",
    });
  }

  const alreadyVoted = state.votes.some(
    (vote) => vote.voterName.toLowerCase() === normalizedVoterName.toLowerCase()
  );

  if (alreadyVoted) {
    return res.status(409).json({
      message: "Este votante ya ha registrado un voto.",
    });
  }

  state.votes.push({
    voterName: normalizedVoterName,
    option: normalizedOption,
    createdAt: new Date().toISOString(),
  });

  writeState(state);

  return res.status(201).json({
    message: "Voto registrado correctamente.",
    totalVotes: state.votes.length,
    results: buildResults(state),
  });
});

app.post("/api/reset", (_req, res) => {
  const state = readState();
  state.votes = [];
  writeState(state);

  res.json({
    message: "La votacion se ha reiniciado.",
    totalVotes: 0,
    results: buildResults(state),
  });
});

app.listen(PORT, () => {
  ensureDataFile();
  console.log(`Servidor disponible en http://localhost:${PORT}`);
});
