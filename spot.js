const ROUNDS = 3;
const boxes = [document.getElementById("playlist0"), document.getElementById("playlist1")];
const progress = document.getElementById("progress");
const feedback = document.getElementById("feedback");
const nextButton = document.getElementById("next");

let round, score, totalRepeats, playlists, realIndex;

const times = (n) => (n === 1 ? "1 time" : `${n} times`);

function drawPlaylist(box, songs, name) {
  const heading = document.createElement("h3");
  heading.textContent = name;

  const list = document.createElement("ol");
  list.setAttribute("aria-label", `${name} songs, by artist`);
  songs.forEach((artist) => {
    const song = document.createElement("li");
    song.className = `song artist-${artist}`;
    song.textContent = artist;
    list.append(song);
  });

  const pick = document.createElement("button");
  pick.textContent = `${name} is the real shuffle`;
  pick.addEventListener("click", () => choose(boxes.indexOf(box)));

  box.className = "playlist";
  box.replaceChildren(heading, list, pick);
}

function startRound() {
  realIndex = Math.random() < 0.5 ? 0 : 1;
  playlists = [0, 1].map((i) =>
    i === realIndex ? shuffle(makePlaylist()) : shuffleWithoutRepeats(makePlaylist())
  );
  boxes.forEach((box, i) => drawPlaylist(box, playlists[i], `Playlist ${i + 1}`));
  progress.textContent = `Round ${round} of ${ROUNDS}`;
  feedback.textContent = "";
  nextButton.hidden = true;
}

function choose(picked) {
  const repeats = countRepeats(playlists[realIndex]);
  const correct = picked === realIndex;
  if (correct) score++;
  totalRepeats += repeats;

  boxes.forEach((box, i) => {
    const real = i === realIndex;
    box.classList.add(real ? "real" : "arranged");
    box.querySelector("h3").textContent += real ? ": real shuffle" : ": arranged";
    box.querySelector("button").remove();
    box.querySelectorAll(".song").forEach((song, s) => {
      if (isRepeat(playlists[i], s)) song.classList.add("repeat");
    });
  });

  const answer = correct ? "Yes!" : "Not this time.";
  const detail = repeats === 0
    ? "This was a rare one: the real shuffle had no repeats either, so there was nothing to give it away."
    : `In the real shuffle, an artist played again straight away ${times(repeats)}. In the arranged one, that never happens.`;
  feedback.textContent = `${answer} ${detail}`;

  nextButton.textContent = round === ROUNDS ? "See how you did" : "Next round";
  nextButton.hidden = false;
  nextButton.focus({ preventScroll: true });
}

function showSummary() {
  boxes.forEach((box) => box.replaceChildren());
  progress.textContent = `You found the real shuffle ${times(score)} out of ${ROUNDS}.`;
  feedback.textContent =
    `Your ${ROUNDS} real shuffles had ${totalRepeats} back-to-back ${totalRepeats === 1 ? "repeat" : "repeats"} in total. ` +
    "With playlists like these, a fair shuffle has about 3 on average, and about 96 out of every 100 shuffles have at least one. " +
    "So a playlist with no repeats looks nicely mixed, but it is the one to be suspicious of.";
  nextButton.textContent = "Play again";
}

function startGame() {
  round = 1;
  score = 0;
  totalRepeats = 0;
  startRound();
}

nextButton.addEventListener("click", () => {
  if (round > ROUNDS) return startGame();
  round++;
  if (round > ROUNDS) showSummary();
  else startRound();
});

startGame();
