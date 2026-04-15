const pollTitle = document.getElementById("poll-title");
const totalVotes = document.getElementById("total-votes");
const voteForm = document.getElementById("vote-form");
const voterNameInput = document.getElementById("voter-name");
const voteOptionSelect = document.getElementById("vote-option");
const resultsContainer = document.getElementById("results");
const messageElement = document.getElementById("message");
const refreshButton = document.getElementById("refresh-button");
const resetButton = document.getElementById("reset-button");

function setMessage(text, type = "") {
  messageElement.textContent = text;
  messageElement.className = `message ${type}`.trim();
}

function renderResults(results, votesCount) {
  resultsContainer.innerHTML = "";

  results.forEach((result) => {
    const percentage = votesCount === 0 ? 0 : Math.round((result.total / votesCount) * 100);
    const card = document.createElement("article");
    card.className = "result-card";
    card.innerHTML = `
      <header>
        <strong>${result.option}</strong>
        <span>${result.total} voto(s) - ${percentage}%</span>
      </header>
      <div class="bar-track">
        <div class="bar-fill" style="width: ${percentage}%"></div>
      </div>
    `;
    resultsContainer.appendChild(card);
  });
}

function populateOptions(options) {
  voteOptionSelect.innerHTML = options
    .map((option) => `<option value="${option}">${option}</option>`)
    .join("");
}

async function loadPoll() {
  const response = await fetch("/api/poll");
  const data = await response.json();

  pollTitle.textContent = data.title;
  totalVotes.textContent = data.totalVotes;
  populateOptions(data.options);
  renderResults(data.results, data.totalVotes);
}

async function submitVote(event) {
  event.preventDefault();
  setMessage("Registrando voto...");

  const payload = {
    voterName: voterNameInput.value,
    option: voteOptionSelect.value,
  };

  const response = await fetch("/api/vote", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    setMessage(data.message || "No se pudo registrar el voto.", "error");
    return;
  }

  voteForm.reset();
  setMessage(data.message, "success");
  totalVotes.textContent = data.totalVotes;
  renderResults(data.results, data.totalVotes);
}

async function resetPoll() {
  const confirmed = window.confirm("Se eliminaran todos los votos. Quieres continuar?");
  if (!confirmed) {
    return;
  }

  const response = await fetch("/api/reset", { method: "POST" });
  const data = await response.json();

  totalVotes.textContent = data.totalVotes;
  renderResults(data.results, data.totalVotes);
  setMessage(data.message, "success");
}

voteForm.addEventListener("submit", (event) => {
  submitVote(event).catch(() => {
    setMessage("Ha ocurrido un error inesperado.", "error");
  });
});

refreshButton.addEventListener("click", () => {
  loadPoll()
    .then(() => setMessage("Resultados actualizados."))
    .catch(() => setMessage("No se pudieron actualizar los resultados.", "error"));
});

resetButton.addEventListener("click", () => {
  resetPoll().catch(() => {
    setMessage("No se pudo reiniciar la votacion.", "error");
  });
});

loadPoll().catch(() => {
  setMessage("No se pudieron cargar los datos iniciales.", "error");
});
