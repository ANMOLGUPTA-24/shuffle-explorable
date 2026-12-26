const FLIPS = 20;
const yourList = document.getElementById("yourFlips");
const realList = document.getElementById("realFlips");
const coinProgress = document.getElementById("coinProgress");
const coinResult = document.getElementById("coinResult");
const flipButtons = document.getElementById("flipButtons");

let yourFlips = [];

function longestStreak(flips) {
  let best = { start: 0, length: 0 };
  let start = 0;
  flips.forEach((flip, i) => {
    if (flip !== flips[start]) start = i;
    if (i - start + 1 > best.length) best = { start, length: i - start + 1 };
  });
  return best;
}

function countSwitches(flips) {
  return flips.filter((flip, i) => i > 0 && flip !== flips[i - 1]).length;
}

// Chance that no streak in 20 fair flips is longer than max.
// ways[n] counts how to split n flips into streaks of 1 to max.
function chanceNoLongerThan(max) {
  const ways = [1];
  for (let n = 1; n <= FLIPS; n++) {
    ways[n] = 0;
    for (let streak = 1; streak <= Math.min(max, n); streak++) ways[n] += ways[n - streak];
  }
  return (2 * ways[FLIPS]) / 2 ** FLIPS;
}

function outOf100(chance) {
  const n = Math.round(chance * 100);
  return n < 1 ? "Fewer than 1 in 100" : `About ${n} in 100`;
}

function drawFlips(list, flips, showStreak) {
  const { start, length } = longestStreak(flips);
  const circles = Array.from({ length: FLIPS }, (_, i) => {
    const circle = document.createElement("li");
    circle.className = `flip ${flips[i] ?? "empty"}`;
    circle.textContent = flips[i] ?? "";
    if (showStreak && i >= start && i < start + length) circle.classList.add("streak");
    return circle;
  });
  list.replaceChildren(...circles);
}

function flipRealCoin() {
  const flips = Array.from({ length: FLIPS }, () => (Math.random() < 0.5 ? "H" : "T"));
  drawFlips(realList, flips, true);
  document.getElementById("realStreak").textContent =
    `Longest streak: ${longestStreak(flips).length}. Switched sides ${countSwitches(flips)} times.`;
}

function describeStreak(length) {
  if (length <= 3) {
    return `${outOf100(chanceNoLongerThan(length))} real coins would have a longest streak as short as yours.`;
  }
  const atLeast = outOf100(1 - chanceNoLongerThan(length - 1));
  const verdict = length <= 6 ? "Your streak is normal for a real coin." : "Your streak is unusually long.";
  return `${verdict} ${atLeast} would have one at least that long.`;
}

function showCoinResult() {
  const { length } = longestStreak(yourFlips);
  const switches = countSwitches(yourFlips);
  coinProgress.textContent = `Your longest streak: ${length}. You switched sides ${switches} ${switches === 1 ? "time" : "times"}.`;
  document.getElementById("coinFeedback").textContent =
    `${describeStreak(length)} A real coin switches sides 9 or 10 times on average. People making it up usually switch more often than that.`;
  drawFlips(yourList, yourFlips, true);
  flipRealCoin();
  flipButtons.hidden = true;
  coinResult.hidden = false;
  document.getElementById("flipReal").focus({ preventScroll: true });
}

function addFlip(side) {
  yourFlips.push(side);
  if (yourFlips.length === FLIPS) return showCoinResult();
  drawFlips(yourList, yourFlips, false);
  coinProgress.textContent = `${yourFlips.length} of ${FLIPS} flips`;
}

function restartCoin() {
  yourFlips = [];
  flipButtons.hidden = false;
  coinResult.hidden = true;
  coinProgress.textContent = `0 of ${FLIPS} flips`;
  drawFlips(yourList, yourFlips, false);
}

document.getElementById("heads").addEventListener("click", () => addFlip("H"));
document.getElementById("tails").addEventListener("click", () => addFlip("T"));
document.getElementById("flipReal").addEventListener("click", flipRealCoin);
document.getElementById("restartCoin").addEventListener("click", () => {
  restartCoin();
  document.getElementById("heads").focus();
});
restartCoin();
