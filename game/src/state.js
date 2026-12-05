// state.js — the festival state machine. Pure logic, no DOM: the UI calls
// these functions and renders the result, and the node tests drive the
// same functions to prove the rules hold.
import { dealRack, matchTiles, scoreWord, WORD_SET, mulberry } from "./rack.js";
import { wishById, offerWishes } from "./wishes.js";
import { startGrand, grandFilter, grandStepOk, grandAdvance } from "./grand.js";

export const GOAL = 12;
export const MAX_CANDLES = 3;
export const MAX_HINTS = 3;

export function newGame(seed = Date.now()) {
  const rng = mulberry(seed);
  const state = {
    rng, seed,
    score: 0, streak: 0, bestStreak: 0,
    candles: MAX_CANDLES, hints: MAX_HINTS,
    lanterns: [], // { word, golden, score, chained }
    constellations: [], // { name, lanternIdx: [i,j,k] }
    grand: null, // active Grand Wish (3-lantern quest)
    chain: 0, bestChain: 0,
    lastWord: null,
    wish: wishById("any"),
    rack: null, solution: null,
    picked: [], // tile ids in order
    phase: "playing", // playing | choosing | won | lost
    offered: [],
    message: "",
  };
  dealInto(state);
  return state;
}

function ctxOf(state) {
  return { lastWord: state.lastWord, colors: new Set(state.picked.map((id) => state.rack[id].flame)) };
}

function dealInto(state) {
  const ctx = { lastWord: state.lastWord, colors: new Set() };
  const { tiles, solution } = dealRack(state.wish, ctx, state.rng, grandFilter(state.grand));
  state.rack = tiles;
  state.solution = solution;
  state.picked = [];
}

export function pickedWord(state) {
  return state.picked.map((id) => state.rack[id].letter).join("");
}

export function preview(state) {
  const word = pickedWord(state);
  const inDict = word.length >= 3 && WORD_SET.has(word);
  const fits = word.length > 0 && matchTiles(word, state.rack) !== null;
  const ctx = ctxOf(state);
  const meetsWish = word.length >= 3 && state.wish.test(word, ctx);
  const colors = ctx.colors;
  const golden = [...word].some((c) => "JQXZ".includes(c));
  const score = inDict && meetsWish ? scoreWord(word, state.wish, state.streak) : null;
  const chained = state.lastWord !== null && word.length >= 3 && word[0] === state.lastWord[state.lastWord.length - 1];
  const chainBonus = chained ? 10 * (state.chain + 1) : 0;
  const grandOk = state.grand ? grandStepOk(state.grand, word) : false;
  return { word, inDict, fits, meetsWish, colors, golden, score, chained, chainBonus, grandOk };
}

export function pickTile(state, id) {
  if (state.phase !== "playing") return;
  if (!state.picked.includes(id)) state.picked.push(id);
}
export function unpickLast(state) { state.picked.pop(); }
export function clearPicked(state) { state.picked = []; }
export function typeLetter(state, letter) {
  if (state.phase !== "playing") return;
  // Prefer the dealer's solution tiles so keyboard play can always reach
  // the guaranteed word (including its flame colours); clicking stays free.
  const free = state.rack.filter((x) => x.letter === letter && !state.picked.includes(x.id));
  const t = free.find((x) => x.solution) || free[0];
  if (t) state.picked.push(t.id);
}

// Launch the picked word. Returns an event describing what happened.
export function launch(state) {
  const pv = preview(state);
  if (state.phase !== "playing" || pv.word.length < 3) return { kind: "ignore" };
  if (!pv.inDict) return { kind: "invalid", word: pv.word };
  if (!pv.meetsWish) {
    state.candles -= 1;
    state.streak = 0;
    state.chain = 0;
    state.picked = [];
    if (state.candles <= 0) { state.phase = "lost"; return { kind: "lost", word: pv.word }; }
    return { kind: "candle", word: pv.word, candles: state.candles };
  }
  const sc = pv.score;
  let total = sc.total + pv.chainBonus;
  state.chain = pv.chained ? state.chain + 1 : 0;
  state.bestChain = Math.max(state.bestChain, state.chain);
  let grandEvent = null;
  if (state.grand && pv.grandOk) {
    grandAdvance(state.grand, pv.word);
    if (state.grand.progress >= state.grand.need) {
      total += 150;
      const idxs = state.lanterns.map((l, i) => (l.grandId === state.grand.id && l.grandFrom === state.grand.fromLantern ? i : -1)).filter((i) => i >= 0);
      idxs.push(state.lanterns.length);
      state.constellations.push({ name: state.grand.name, lanternIdx: idxs });
      grandEvent = { kind: "grand-complete", name: state.grand.name };
      state.grand = null;
    } else grandEvent = { kind: "grand-step", progress: state.grand.progress };
  }
  state.score += total;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.lastWord = pv.word;
  state.lanterns.push({ word: pv.word, golden: pv.golden, score: total, chained: pv.chained, grandId: state.grand ? state.grand.id : null, grandFrom: state.grand ? state.grand.fromLantern : null });
  state.picked = [];
  if (state.lanterns.length >= GOAL) { state.phase = "won"; return { kind: "won", word: pv.word, score: { ...sc, total }, grandEvent }; }
  if (!state.grand && state.lanterns.length % 4 === 0) {
    state.grand = startGrand(state.rng, state.lanterns.length);
    grandEvent = { kind: "grand-start", name: state.grand.name, text: state.grand.text };
  }
  state.offered = offerWishes({ lastWord: state.lastWord, colors: new Set() }, state.rng);
  state.phase = "choosing";
  return { kind: "lantern", word: pv.word, score: { ...sc, total }, golden: pv.golden, chained: pv.chained, chain: state.chain, grandEvent };
}

export function chooseWish(state, wishId) {
  if (state.phase !== "choosing") return;
  state.wish = wishById(wishId);
  state.phase = "playing";
  dealInto(state);
}

// A hint whispers the hidden solution and costs a hint + 15 points.
export function useHint(state) {
  if (state.phase !== "playing" || state.hints <= 0) return null;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 15);
  return state.solution;
}

export function wickTip(state) {
  if (state.phase === "won") return "Twelve lanterns! The whole sky is glowing — thank you for a beautiful festival.";
  if (state.phase === "lost") return "The candles are out… but every festival deserves another night. Play again?";
  if (state.phase === "choosing") return "Lovely launch! Gentle wishes are safer; Bold wishes pay more. Choose well.";
  if (state.grand) return `${state.grand.name}: ${state.grand.text} (${state.grand.progress}/3 done). “${state.solution}” advances it.`;
  const ctx = { lastWord: state.lastWord, colors: new Set() };
  const tip = state.wish.tip(state.solution, ctx);
  if (state.lastWord && state.solution[0] === state.lastWord[state.lastWord.length - 1]) return tip + ` It also chains from ${state.lastWord}!`;
  return tip;
}
