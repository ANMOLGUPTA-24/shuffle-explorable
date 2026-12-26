const ARTISTS = ["A", "B", "C", "D", "E"];
const SONGS_EACH = 4;

function makePlaylist() {
  return ARTISTS.flatMap((artist) => Array(SONGS_EACH).fill(artist));
}

// Fisher-Yates: every order is equally likely
function shuffle(songs) {
  const mixed = [...songs];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
}

function isRepeat(songs, i) {
  return i > 0 && songs[i] === songs[i - 1];
}

function countRepeats(songs) {
  return songs.filter((_, i) => isRepeat(songs, i)).length;
}

// Shuffle again and again until no artist plays twice in a row
function shuffleWithoutRepeats(songs) {
  let mixed = shuffle(songs);
  while (countRepeats(mixed) > 0) mixed = shuffle(songs);
  return mixed;
}

function makeSongList(songs, label) {
  const list = document.createElement("ol");
  list.setAttribute("aria-label", label);
  songs.forEach((artist) => {
    const song = document.createElement("li");
    song.className = `song artist-${artist}`;
    song.textContent = artist;
    list.append(song);
  });
  return list;
}

function markRepeats(box, songs) {
  box.querySelectorAll(".song").forEach((song, i) => {
    if (isRepeat(songs, i)) song.classList.add("repeat");
  });
}
