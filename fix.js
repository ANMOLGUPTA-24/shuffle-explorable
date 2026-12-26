const SHOWN = 10;
const GUESSES = 5;
const gapInput = document.getElementById("gap");
const hiddenPlaylist = document.getElementById("hiddenPlaylist");
const artistButtons = document.getElementById("artistButtons");
const nextProgress = document.getElementById("nextProgress");
const nextFeedback = document.getElementById("nextFeedback");
const newPlaylist = document.getElementById("newPlaylist");

const rules = new Map();
let hiddenSongs, guesses;

// Counts every playlist where an artist waits for at least `gap` other songs.
// left = songs left for each artist, recent = the last `gap` artists played.
function makeRule(gap) {
  const start = { left: ARTISTS.map(() => SONGS_EACH), recent: [] };
  const wayCounts = new Map();
  const guessScores = new Map();
  const nameOf = ({ left, recent }) => `${left}|${recent}`;
  const isDone = ({ left }) => left.every((n) => n === 0);

  const play = ({ left, recent }, a) => ({
    left: left.map((n, i) => (i === a ? n - 1 : n)),
    recent: gap === 0 ? [] : [...recent, a].slice(-gap),
  });

  function countWays(state) {
    if (isDone(state)) return 1;
    const name = nameOf(state);
    if (!wayCounts.has(name)) {
      wayCounts.set(name, choices(state).reduce((sum, choice) => sum + choice.ways, 0));
    }
    return wayCounts.get(name);
  }

  function choices(state) {
    return ARTISTS.map((_, a) => a)
      .filter((a) => state.left[a] > 0 && !state.recent.includes(a))
      .map((a) => ({ artist: a, state: play(state, a) }))
      .map((choice) => ({ ...choice, ways: countWays(choice.state) }));
  }

  // Average number right for someone who always picks the most likely artist
  function guesserScore(state) {
    if (isDone(state)) return 0;
    const name = nameOf(state);
    if (!guessScores.has(name)) {
      const total = countWays(state);
      let best = 0;
      let later = 0;
      for (const choice of choices(state)) {
        if (choice.ways === 0) continue;
        const chance = choice.ways / total;
        best = Math.max(best, chance);
        later += chance * guesserScore(choice.state);
      }
      guessScores.set(name, best + later);
    }
    return guessScores.get(name);
  }

  // Picking each artist by its number of ways makes every allowed playlist equally likely
  function makeSongs() {
    const songs = [];
    let state = start;
    while (!isDone(state)) {
      let pick = Math.random() * countWays(state);
      const options = choices(state).filter((choice) => choice.ways > 0);
      const chosen = options.find((choice) => (pick -= choice.ways) < 0) ?? options.at(-1);
      songs.push(ARTISTS[chosen.artist]);
      state = chosen.state;
    }
    return songs;
  }

  return { score: guesserScore(start), makeSongs };
}

function getRule(gap) {
  if (!rules.has(gap)) rules.set(gap, makeRule(gap));
  return rules.get(gap);
}

function showRule() {
  const gap = Number(gapInput.value);
  const total = ARTISTS.length * SONGS_EACH;
  const { score } = getRule(gap);
  const text = gap === 0 ? "no rule" : `${gap} other ${gap === 1 ? "song" : "songs"} first`;
  document.getElementById("gapRule").textContent = text;
  gapInput.setAttribute("aria-valuetext", text);
  document.getElementById("gapGuesser").textContent =
    `Someone who remembers every song would guess about ${Math.round(score)} out of ${total} right.`;
  document.getElementById("gapMeter").style.width = `${(score / total) * 100}%`;
}

function drawHidden() {
  const finished = guesses.length === GUESSES;
  hiddenPlaylist.replaceChildren(makeSongList(hiddenSongs, "Songs so far, by artist"));
  hiddenPlaylist.querySelectorAll(".song").forEach((song, i) => {
    const guess = guesses[i - SHOWN];
    if (guess === hiddenSongs[i]) song.classList.add("right");
    if (finished || i < SHOWN + guesses.length) return;
    song.className = i === SHOWN + guesses.length ? "song unknown next" : "song unknown";
    song.textContent = "?";
  });
  artistButtons.hidden = finished;
  newPlaylist.hidden = !finished;
}

function startGuessing() {
  hiddenSongs = getRule(Number(gapInput.value)).makeSongs();
  guesses = [];
  nextProgress.textContent = `Which artist plays next? Guess 1 of ${GUESSES}`;
  nextFeedback.textContent = "";
  drawHidden();
}

function guessNext(artist) {
  const answer = hiddenSongs[SHOWN + guesses.length];
  guesses.push(artist);
  nextFeedback.textContent = artist === answer ? `Yes, it was ${answer}.` : `No, it was ${answer}.`;
  if (guesses.length < GUESSES) {
    nextProgress.textContent = `Which artist plays next? Guess ${guesses.length + 1} of ${GUESSES}`;
  } else {
    const right = guesses.filter((guess, i) => guess === hiddenSongs[SHOWN + i]).length;
    nextProgress.textContent = `You got ${right} out of ${GUESSES}.`;
    nextFeedback.textContent += Number(gapInput.value) < 4
      ? " Now move the slider all the way right and try again."
      : " See the pattern? The same five artists just go round and round.";
  }
  drawHidden();
  if (guesses.length === GUESSES) newPlaylist.focus({ preventScroll: true });
}

ARTISTS.forEach((artist) => {
  const button = document.createElement("button");
  button.className = `artist-${artist}`;
  button.textContent = artist;
  button.setAttribute("aria-label", `Artist ${artist}`);
  button.addEventListener("click", () => guessNext(artist));
  artistButtons.append(button);
});
gapInput.addEventListener("input", () => {
  showRule();
  startGuessing();
});
newPlaylist.addEventListener("click", () => {
  startGuessing();
  artistButtons.children[0].focus({ preventScroll: true });
});
showRule();
startGuessing();
