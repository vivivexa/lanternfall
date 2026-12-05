// rack.js — dealing and scoring. A rack is dealt around a hidden solution
// word that satisfies the active wish, so the wish is always achievable.
// Decoys are common letters; flame colours are painted so colour wishes
// hold for the hidden word too.
import { WORDS } from "./words.js";

export const FLAMES = ["amber", "teal", "rose", "violet"];
export const LETTER_POINTS = {
  A:1,B:3,C:3,D:2,E:1,F:4,G:2,H:4,I:1,J:8,K:5,L:1,M:3,N:1,O:1,P:3,Q:10,
  R:1,S:1,T:1,U:1,V:4,W:4,X:8,Y:4,Z:10,
};
const DECOY_BAG = "EEEAAAAIIIOOOUUUNNNRRRSSSTTTLLLDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ";

// Clean dictionary: unique, A–Z only, 3–8 letters.
export const DICTIONARY = [...new Set(WORDS.filter((w) => /^[A-Z]{3,8}$/.test(w)))];
export const WORD_SET = new Set(DICTIONARY);

// Words that satisfy a wish under ctx (colour wishes are checked later,
// against the painted tiles, so here we only require the word-side test
// with a generous colour set).
function candidatesFor(wish, ctx, extraFilter) {
  const probe = { ...ctx, colors: new Set(FLAMES) };
  return DICTIONARY.filter((w) => wish.test(w, probe) && (!extraFilter || extraFilter(w)));
}

export function dealRack(wish, ctx, rng, extraFilter = null) {
  let pool = candidatesFor(wish, ctx, extraFilter);
  if (pool.length === 0 && extraFilter) pool = candidatesFor(wish, ctx, null); // never deal an impossible rack
  if (pool.length === 0) throw new Error("no candidate word for wish " + wish.id);
  const solution = pool[Math.floor(rng() * pool.length)];
  const tiles = [...solution].map((letter) => ({ letter, flame: FLAMES[Math.floor(rng() * 4)], solution: true }));
  // Paint solution tiles so colour wishes hold for the hidden word.
  if (wish.needsColor === 2 || wish.needsColor === 3) {
    const need = Math.min(wish.needsColor, tiles.length);
    const order = [...FLAMES].sort(() => rng() - 0.5);
    for (let i = 0; i < need; i++) tiles[i].flame = order[i];
  } else if (wish.needsColor === "rose-teal") {
    tiles[0].flame = "rose";
    if (tiles.length > 1) tiles[1].flame = "teal";
  }
  while (tiles.length < 9) {
    tiles.push({
      letter: DECOY_BAG[Math.floor(rng() * DECOY_BAG.length)],
      flame: FLAMES[Math.floor(rng() * 4)],
      solution: false,
    });
  }
  // Shuffle so the solution is not sitting in order.
  for (let i = tiles.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  tiles.forEach((t, i) => { t.id = i; });
  return { tiles, solution };
}

// Can `word` be built from these tiles? Returns used tile ids or null.
export function matchTiles(word, tiles) {
  const used = new Set();
  const ids = [];
  for (const ch of word) {
    const t = tiles.find((x) => x.letter === ch && !used.has(x.id));
    if (!t) return null;
    used.add(t.id);
    ids.push(t.id);
  }
  return ids;
}

export function scoreWord(word, wish, streak) {
  const base = [...word].reduce((s, c) => s + LETTER_POINTS[c], 0);
  const golden = [...word].some((c) => "JQXZ".includes(c)) ? 40 : 0;
  const lengthBonus = word.length >= 7 ? 25 : word.length >= 6 ? 12 : 0;
  const subtotal = base + wish.bonus + golden + lengthBonus;
  const multiplier = 1 + 0.25 * Math.min(streak, 8);
  return { base, golden, lengthBonus, wishBonus: wish.bonus, multiplier, total: Math.round(subtotal * multiplier) };
}

// Deterministic RNG for screenshot seeds and tests.
export function mulberry(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
