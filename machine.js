const BATCH = 1000;
const BATCH_TIME = 1800; // milliseconds
const LAST_COLUMN = 8; // this column means "8 or more"
const guessInput = document.getElementById("noRepeatGuess");
const machine = document.getElementById("machine");
const guessBox = document.getElementById("guessBox");
const lastShuffle = document.getElementById("lastShuffle");
const chart = document.getElementById("chart");
const machineResult = document.getElementById("machineResult");
const machineButtons = ["shuffleOnce", "shuffleMany", "resetMachine"].map((id) => document.getElementById(id));

let counts, repeatSum, shuffleTotal;

const withCommas = (n) => n.toLocaleString("en-US");
const columnName = (i) => (i === LAST_COLUMN ? `${i}+` : `${i}`);

function runShuffle() {
  const songs = shuffle(makePlaylist());
  const repeats = countRepeats(songs);
  counts[Math.min(repeats, LAST_COLUMN)]++;
  repeatSum += repeats;
  shuffleTotal++;
  return songs;
}

function showLastShuffle(songs) {
  lastShuffle.replaceChildren(makeSongList(songs, "Latest shuffle, by artist"));
  markRepeats(lastShuffle, songs);
}

function drawChart() {
  const tallest = Math.max(10, ...counts);
  chart.querySelectorAll(".column").forEach((column, i) => {
    const share = shuffleTotal === 0 ? 0 : (counts[i] / shuffleTotal) * 100;
    const text = `${withCommas(counts[i])} ${counts[i] === 1 ? "shuffle" : "shuffles"} (${share.toFixed(1)}%)`;
    column.querySelector(".bar").style.height = `${(counts[i] / tallest) * 100}%`;
    column.querySelector(".tip").textContent = text;
    column.setAttribute("aria-label", `${columnName(i)} ${i === 1 ? "repeat" : "repeats"}: ${text}`);
  });
  document.getElementById("chartTable").replaceChildren(
    ...counts.map((count, i) => {
      const row = document.createElement("tr");
      row.append(document.createElement("td"), document.createElement("td"));
      row.children[0].textContent = columnName(i);
      row.children[1].textContent = withCommas(count);
      return row;
    })
  );
  document.getElementById("machineTotal").textContent =
    shuffleTotal === 0
      ? "No shuffles yet"
      : `${withCommas(shuffleTotal)} ${shuffleTotal === 1 ? "shuffle" : "shuffles"} so far, with ${(repeatSum / shuffleTotal).toFixed(1)} repeats on average`;
}

function showMachineResult() {
  machineResult.textContent =
    `Out of ${withCommas(shuffleTotal)} shuffles, ${withCommas(counts[0])} had no repeats. ` +
    `You guessed ${withCommas(Number(guessInput.value))} out of 1,000. ` +
    "Over the long run it is about 39 out of 1,000. " +
    "So an app that never repeats an artist is throwing away about 96 out of every 100 fair shuffles.";
}

function shuffleMany() {
  const before = shuffleTotal;
  const startTime = performance.now();
  const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : BATCH_TIME;
  machineButtons.forEach((button) => (button.disabled = true));
  machineResult.textContent = "";

  function frame() {
    const done = Math.min(1, (performance.now() - startTime) / duration);
    const goal = before + Math.max(1, Math.round(done * BATCH));
    let songs;
    while (shuffleTotal < goal) songs = runShuffle();
    if (songs) showLastShuffle(songs);
    drawChart();
    if (done < 1) return requestAnimationFrame(frame);
    machineButtons.forEach((button) => (button.disabled = false));
    showMachineResult();
  }
  requestAnimationFrame(frame);
}

function buildChart() {
  const columns = Array.from({ length: LAST_COLUMN + 1 }, (_, i) => {
    const column = document.createElement("div");
    column.className = i === 0 ? "column none" : "column";
    column.tabIndex = 0;
    column.setAttribute("role", "img");
    column.innerHTML = '<div class="track"><div class="bar"><span class="tip"></span></div></div><div class="tick"></div>';
    column.querySelector(".tick").textContent = columnName(i);
    return column;
  });
  chart.replaceChildren(...columns);
}

function showGuess() {
  document.getElementById("guessValue").textContent = withCommas(Number(guessInput.value));
}

function resetMachine() {
  counts = Array(LAST_COLUMN + 1).fill(0);
  repeatSum = 0;
  shuffleTotal = 0;
  lastShuffle.replaceChildren();
  machineResult.textContent = "";
  machine.hidden = true;
  guessBox.hidden = false;
  drawChart();
}

guessInput.addEventListener("input", showGuess);
document.getElementById("lockGuess").addEventListener("click", () => {
  guessBox.hidden = true;
  machine.hidden = false;
  document.getElementById("shuffleOnce").focus({ preventScroll: true });
});
document.getElementById("shuffleOnce").addEventListener("click", () => {
  showLastShuffle(runShuffle());
  drawChart();
  machineResult.textContent = "";
});
document.getElementById("shuffleMany").addEventListener("click", shuffleMany);
document.getElementById("resetMachine").addEventListener("click", () => {
  resetMachine();
  guessInput.focus();
});

buildChart();
showGuess();
resetMachine();
