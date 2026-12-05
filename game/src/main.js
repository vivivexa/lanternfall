// main.js — boots Lanternfall, wires input, and builds the staged
// screenshot scenes (?shot=cover|wish|rules|win&seed=N) the dossier uses.
import { newGame, pickTile, unpickLast, clearPicked, typeLetter, launch, chooseWish, useHint } from "./state.js";
import { wishById } from "./wishes.js";
import { dealRack } from "./rack.js";
import { Sky } from "./sky.js";
import { render, toast, shakeTray } from "./ui.js";
import { sfx } from "./audio.js";

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 7);
const shot = params.get("shot");

const sky = new Sky(document.getElementById("sky"));
sky.start();
let state = newGame(seed);

function refresh() { render(state, sky); }

function doLaunch() {
  const ev = launch(state);
  if (ev.kind === "invalid") { sfx.invalid(); shakeTray(); toast(`“${ev.word}” isn't in the word list — no harm done.`); }
  else if (ev.kind === "candle") { sfx.candle(); toast(`“${ev.word}” broke the wish — a candle burned out! ${ev.candles} left.`); }
  else if (ev.kind === "lantern") {
    sfx.launch(ev.golden); sky.launch(ev.word, ev.golden);
    let msg = `${ev.golden ? "★ Golden lantern" : "🏮 Lantern"} “${ev.word}” away! +${ev.score.total} pts`;
    if (ev.chained) msg += ` · Chain ×${ev.chain}!`;
    if (ev.grandEvent?.kind === "grand-complete") msg += ` · ✦ ${ev.grandEvent.name} constellation complete! +150`;
    else if (ev.grandEvent?.kind === "grand-step") msg += ` · ✦ Grand Wish ${ev.grandEvent.progress}/3`;
    else if (ev.grandEvent?.kind === "grand-start") msg += ` · ✦ Grand Wish lit: ${ev.grandEvent.text}`;
    toast(msg, 3000);
    setTimeout(() => sky.settleAll(state.lanterns, state.constellations), 1600);
  }
  else if (ev.kind === "won") { sfx.win(); sky.launch(ev.word, ev.score.golden > 0); }
  else if (ev.kind === "lost") { sfx.lose(); }
  refresh();
}

window.__lf = {
  pick(id) { pickTile(state, id); sfx.pick(); refresh(); },
  unpick(id) { state.picked = state.picked.filter((x) => x !== id); sfx.unpick(); refresh(); },
  choose(id) { chooseWish(state, id); sfx.hint(); refresh(); },
};

document.getElementById("btn-launch").onclick = doLaunch;
document.getElementById("btn-clear").onclick = () => { clearPicked(state); refresh(); };
document.getElementById("btn-hint").onclick = () => {
  const w = useHint(state);
  if (w) { sfx.hint(); toast(`Wick whispers: “${w}” satisfies this wish. (−15 pts)`); }
  else toast("No hints left — trust the rack, a solution always exists.");
  refresh();
};
document.getElementById("btn-rules").onclick = () => document.getElementById("ov-rules").classList.add("show");
document.getElementById("btn-start").onclick = () => document.getElementById("ov-rules").classList.remove("show");
document.getElementById("btn-again").onclick = () => { state = newGame(Date.now()); sky.settleAll([]); refresh(); };

window.addEventListener("keydown", (e) => {
  if (document.getElementById("ov-rules").classList.contains("show")) {
    if (e.key === "Enter" || e.key === "Escape") document.getElementById("ov-rules").classList.remove("show");
    return;
  }
  if (/^[a-zA-Z]$/.test(e.key)) { typeLetter(state, e.key.toUpperCase()); sfx.pick(); refresh(); }
  else if (e.key === "Backspace") { unpickLast(state); sfx.unpick(); refresh(); }
  else if (e.key === "Enter") doLaunch();
  else if (e.key === "Escape") { clearPicked(state); refresh(); }
});

// ---- staged screenshot scenes -------------------------------------------
function stageCover() {
  // Mid-game: 9 lanterns lit, one constellation drawn, a Grand Wish at 1/3,
  // a Bold three-colour wish active, and a chained launch-ready word typed.
  const lit = [
    { word: "MOON", golden: false, score: 31 }, { word: "NIGHT", golden: false, score: 44, chained: true },
    { word: "TWILIGHT", golden: false, score: 71, chained: true }, { word: "TEAL", golden: false, score: 38 },
    { word: "GARDEN", golden: false, score: 55 }, { word: "STAR", golden: false, score: 49 },
    { word: "LANTERN", golden: false, score: 83 }, { word: "QUIZ", golden: true, score: 96 },
    { word: "ORCHID", golden: false, score: 62 },
  ];
  state.lanterns = lit;
  state.constellations = [{ name: "The Letter Star", lanternIdx: [4, 5, 6] }];
  state.grand = { id: "grand-letter", name: "The Letter Star", letter: "R", text: "Light 3 words that each contain the letter R", progress: 1, need: 3, fromLantern: 8 };
  state.score = 612; state.streak = 4; state.bestStreak = 4; state.chain = 0; state.candles = 2; state.hints = 2;
  state.lastWord = "ORCHID";
  state.wish = wishById("three-colors");
  const { tiles, solution } = dealRack(state.wish, { lastWord: state.lastWord, colors: new Set() }, state.rng,
    (w) => w.includes("R") && w[0] === "D");
  state.rack = tiles; state.solution = solution;
  // Type the whole solution so the checklist shows a launch-ready word.
  const used = new Set();
  for (const ch of solution) {
    const t = tiles.find((x) => x.letter === ch && !used.has(x.id));
    used.add(t.id); state.picked.push(t.id);
  }
  sky.settleAll(lit, state.constellations);
}
function stageWish() {
  stageCover();
  state.picked = [];
  state.phase = "choosing";
  state.offered = [wishById("double"), wishById("mirror")];
}
function stageWin() {
  const words = ["MOON", "NIGHT", "TWILIGHT", "TEAL", "GARDEN", "STAR", "LANTERN", "QUIZ", "ORCHID", "DREAM", "MEADOW", "TWILIGHT"];
  state.lanterns = words.map((w, i) => ({ word: w, golden: ["QUIZ"].includes(w), score: 40 + i * 3, chained: [1, 2, 9, 10].includes(i) }));
  state.constellations = [
    { name: "The Letter Star", lanternIdx: [4, 5, 6] },
    { name: "The Letter Star", lanternIdx: [8, 9, 10] },
  ];
  state.score = 1048; state.streak = 6; state.bestStreak = 6; state.candles = 2; state.hints = 1;
  state.phase = "won";
  sky.settleAll(state.lanterns, state.constellations);
}

if (shot === "cover") { document.getElementById("ov-rules").classList.remove("show"); stageCover(); }
else if (shot === "wish") { document.getElementById("ov-rules").classList.remove("show"); stageWish(); }
else if (shot === "win") { document.getElementById("ov-rules").classList.remove("show"); stageWin(); }
else if (shot === "rules") { stageCover(); state.picked = []; document.getElementById("ov-rules").classList.add("show"); }

refresh();
window.__lfState = () => state;
