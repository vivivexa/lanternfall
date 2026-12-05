# lanternfall

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/vivivexa/lanternfall/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/vivivexa/lanternfall/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Lanternfall: a wish-lit word game.** A small, complete word game for desktop browsers. No install, no network, no build step.

It's the night of the lantern festival. Every word you light sends a paper lantern into the sky — light **12 lanterns to win**. But every lantern carries a **wish**: after each launch you choose 1 of 2 wish cards (a Gentle wish for a small bonus, or a Bold wish for a big one), and your next word must obey it — no letter E, a doubled letter, three flame colours, a palindrome, longer than your last word, and 17 more. The 9-tile rack is always dealt around a hidden word that satisfies the active wish, so a solution always exists; Wick the moth's tips are always true. A live checklist shows whether your word is in the list, meets the wish, and what it will score. Launch a real word that breaks the wish and one of your 3 candles burns out. Streaks multiply your score, and golden letters (J Q X Z ★) light golden lanterns.

## How to play

- Click tiles (or type) to build a word of 3–8 letters from the 9-tile rack, then **Launch lantern**. Words must be in the game's 3,300-word list and built only from tiles you hold.
- After each launch, pick the next wish: **Gentle** (+15…+25) or **Bold** (+45…+70). The new rack always hides a word that satisfies it.
- Watch the checklist before launching: word list ✓, wish ✓, flame colours and golden letters. A wish-breaking launch burns a candle; invalid words cost nothing.
- 3 hints: Wick whispers a word that works (−15 pts each).
- Keys: type letters · **Enter** launch · **Backspace** undo · **Esc** clear.
- Win: 12 lanterns lit. Lose: all 3 candles out.

## Run it

```
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` through any static file server. Staged screenshot scenes: `?shot=cover|wish|rules|win&seed=7`.

## Structure

- `game/src/words.js` — the festival word list (3,300+ common words)
- `game/src/wishes.js` — the 22 wish cards and their rules
- `game/src/rack.js` — fair dealing (racks built around a hidden solution) and scoring
- `game/src/state.js` — the game state machine (pure logic)
- `game/src/sky.js` — canvas festival sky and launch animation
- `game/src/ui.js` — DOM rendering and input
- `game/src/audio.js` — WebAudio chimes generated at runtime
- `game/src/main.js` — boot, input wiring, screenshot scenes

Entry harness: `main.ts` (Node 22) copies `game/` and `screenshots/` to the output and writes the dossier with the vendored make.fun library in `vendor/`.
