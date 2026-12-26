# Why doesn't random shuffle feel random?

You press shuffle, and the same artist plays twice in a row. Is your music app broken, or is this what random looks like?

**[Play it here](https://anmolgupta-24.github.io/shuffle-explorable/)**

![Two playlists, one really shuffled and one arranged](thumbnail.png)

## What you do
1. **Spot the real shuffle:** pick which of two playlists is really random.
2. **Be the coin:** make up 20 coin flips and compare your streaks with a real coin.
3. **The streak machine:** guess how often a shuffle has no repeats, then run 1,000 of them.
4. **Fix the shuffle:** keep artists apart with a slider, and see how easy the next one is to guess.

## How it works
- The shuffle is a Fisher-Yates shuffle, so every order is equally likely.
- The slider counts every playlist that follows the rule, so each allowed playlist is equally likely too.
- The odds for the coin streaks are worked out exactly in the code.

## Files
| File | What it does |
| --- | --- |
| `index.html`, `style.css` | The page and its look |
| `shuffle.js` | Playlists, shuffling and counting repeats |
| `spot.js` | Spot the real shuffle |
| `coin.js` | Be the coin |
| `machine.js` | The streak machine and its chart |
| `fix.js` | The slider and guessing game |

## Built with
Plain HTML, CSS and JavaScript. No libraries.

## Run it
Open `index.html` in a browser. Nothing to install.

## Source
[Shuffle: Making Random Feel More Human](https://engineering.atspotify.com/2025/11/shuffle-making-random-feel-more-human), Spotify Engineering, 2025
