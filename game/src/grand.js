// grand.js — Grand Wishes: three-lantern quests that span several moves.
// Every fourth lantern lights a Grand Wish; the next three words must each
// advance it. The dealer hides a word satisfying both the active wish and
// the current Grand step, so the quest is always achievable. Completing a
// Grand Wish draws a constellation across its three lanterns (+150 pts).
const LETTERS = "AEIONRSTLM";

export const GRAND_WISHES = [
  {
    id: "grand-letter",
    name: "The Letter Star",
    make: (rng) => {
      const letter = LETTERS[Math.floor(rng() * LETTERS.length)];
      return { letter, text: `Light 3 words that each contain the letter ${letter}` };
    },
    step: (g, word) => word.includes(g.letter),
    dealerFilter: (g) => (w) => w.includes(g.letter),
  },
  {
    id: "grand-climb",
    name: "The Climbing Star",
    make: () => ({ lastLen: 0, text: "Light 3 words of strictly increasing length" }),
    step: (g, word) => word.length > g.lastLen,
    dealerFilter: (g) => (w) => w.length > g.lastLen,
    advance: (g, word) => { g.lastLen = word.length; },
  },
  {
    id: "grand-vowels",
    name: "The Vowel Star",
    make: () => ({ text: "Light 3 words that each start with a vowel" }),
    step: (g, word) => "AEIOU".includes(word[0]),
    dealerFilter: () => (w) => "AEIOU".includes(w[0]),
  },
  {
    id: "grand-doubles",
    name: "The Twin Star",
    make: () => ({ text: "Light 3 words that each contain a doubled letter" }),
    step: (g, word) => { for (let i = 0; i + 1 < word.length; i++) if (word[i] === word[i + 1]) return true; return false; },
    dealerFilter: () => (w) => { for (let i = 0; i + 1 < w.length; i++) if (w[i] === w[i + 1]) return true; return false; },
  },
];

export function startGrand(rng, lanternCount) {
  const def = GRAND_WISHES[Math.floor(rng() * GRAND_WISHES.length)];
  const g = { id: def.id, name: def.name, progress: 0, need: 3, fromLantern: lanternCount, ...def.make(rng) };
  return g;
}
export function grandDef(id) { return GRAND_WISHES.find((g) => g.id === id); }
export function grandFilter(g) { return g ? grandDef(g.id).dealerFilter(g) : null; }
export function grandStepOk(g, word) { return g ? grandDef(g.id).step(g, word) : false; }
export function grandAdvance(g, word) {
  if (!g) return;
  const def = grandDef(g.id);
  if (def.advance) def.advance(g, word);
  g.progress += 1;
}
