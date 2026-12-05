// wishes.js — the wish cards. Each wish is a rule the next word must obey.
// test(word, ctx) decides; ctx carries the last word and the flame colours of
// the tiles the player used. needsColor tells the dealer how to paint the
// hidden solution's tiles so a colour wish is always satisfiable.
const VOWELS = "AEIOU";
const GOLDEN = "JQXZ";
const hasAdjacentDouble = (w) => { for (let i = 0; i + 1 < w.length; i++) if (w[i] === w[i + 1]) return true; return false; };
const vowelCount = (w) => [...w].filter((c) => VOWELS.includes(c)).length;
const hasVowelPair = (w) => { for (let i = 0; i + 1 < w.length; i++) if (VOWELS.includes(w[i]) && VOWELS.includes(w[i + 1])) return true; return false; };
const hasAlphaPair = (w) => { for (let i = 0; i + 1 < w.length; i++) if (w.charCodeAt(i + 1) === w.charCodeAt(i) + 1) return true; return false; };
const distinctLetters = (w) => new Set(w).size === w.length;

export const WISHES = [
  { id: "any", tier: "gentle", bonus: 0, text: "Make any word to light your first lantern",
    test: () => true, tip: (w) => `Any word works — the rack hides “${w}”.` },
  { id: "vowel-start", tier: "gentle", bonus: 15, text: "Start your word with a vowel (A E I O U)",
    test: (w) => VOWELS.includes(w[0]), tip: (w) => `A word starting with ${w[0]} is hiding in this rack.` },
  { id: "short", tier: "gentle", bonus: 15, text: "Keep it short: 3 or 4 letters",
    test: (w) => w.length <= 4, tip: (w) => `A ${w.length}-letter word beginning with ${w[0]} will do it.` },
  { id: "ends-vowel", tier: "gentle", bonus: 15, text: "End your word with a vowel",
    test: (w) => VOWELS.includes(w[w.length - 1]), tip: (w) => `One hidden word ends in ${w[w.length - 1]}.` },
  { id: "three-vowels", tier: "gentle", bonus: 20, text: "Use at least 3 vowels",
    test: (w) => vowelCount(w) >= 3, tip: (w) => `“${w}” has ${vowelCount(w)} vowels — and it fits this rack.` },
  { id: "vowel-pair", tier: "gentle", bonus: 20, text: "Include two vowels side by side (like MOON or RAIN)",
    test: hasVowelPair, tip: (w) => `Look for a vowel pair — “${w}” has one.` },
  { id: "five", tier: "gentle", bonus: 20, text: "Exactly 5 letters",
    test: (w) => w.length === 5, tip: (w) => `A 5-letter word starting with ${w[0]} satisfies this wish.` },
  { id: "double", tier: "gentle", bonus: 25, text: "Include a doubled letter (LL, OO, SS…)",
    test: hasAdjacentDouble, tip: (w) => `A word with a doubled letter is hiding here — think “${w}”.` },
  { id: "alpha-pair", tier: "gentle", bonus: 25, text: "Include two letters in alphabet order side by side (AB, DE, ST…)",
    test: hasAlphaPair, tip: (w) => `“${w}” contains neighbouring alphabet letters.` },
  { id: "two-colors", tier: "gentle", bonus: 25, text: "Use tiles of at least 2 flame colours",
    test: (w, ctx) => ctx.colors.size >= 2, needsColor: 2,
    tip: (w) => `Mix flame colours — “${w}” uses more than one.` },
  { id: "no-e", tier: "bold", bonus: 45, text: "No letter E anywhere in your word",
    test: (w) => !w.includes("E"), tip: (w) => `No E needed: “${w}” works.` },
  { id: "long", tier: "bold", bonus: 45, text: "6 letters or longer",
    test: (w) => w.length >= 6, tip: (w) => `A long one hides here: ${w.length} letters, starting with ${w[0]}.` },
  { id: "longer", tier: "bold", bonus: 50, text: "Longer than your last word",
    test: (w, ctx) => ctx.lastWord !== null && w.length > ctx.lastWord.length,
    available: (ctx) => ctx.lastWord !== null && ctx.lastWord.length < 8,
    tip: (w, ctx) => `Beat ${ctx.lastWord.length} letters — a ${w.length}-letter word is in this rack.` },
  { id: "golden", tier: "bold", bonus: 55, text: "Include a golden letter ★ (J, Q, X or Z)",
    test: (w) => [...w].some((c) => GOLDEN.includes(c)),
    tip: (w) => `A golden letter glows in this rack — “${w}” uses it.` },
  { id: "no-repeat", tier: "bold", bonus: 50, text: "No repeated letters — every letter different",
    test: distinctLetters, tip: (w) => `“${w}” uses no letter twice.` },
  { id: "mirror", tier: "bold", bonus: 70, text: "A palindrome — the same forwards and backwards",
    test: (w) => w === [...w].reverse().join(""), tip: (w) => `A mirror word hides here — it starts and ends with ${w[0]}.` },
  { id: "same-ends", tier: "bold", bonus: 55, text: "Start and end with the same letter",
    test: (w) => w[0] === w[w.length - 1], tip: (w) => `One hidden word begins and ends with ${w[0]}.` },
  { id: "three-colors", tier: "bold", bonus: 60, text: "Use tiles of at least 3 flame colours",
    test: (w, ctx) => ctx.colors.size >= 3, needsColor: 3,
    tip: (w) => `Blend three flame colours — “${w}” can do it.` },
  { id: "rose-teal", tier: "bold", bonus: 55, text: "Use at least one rose tile and one teal tile",
    test: (w, ctx) => ctx.colors.has("rose") && ctx.colors.has("teal"), needsColor: "rose-teal",
    tip: (w) => `Rose meets teal in “${w}”.` },
  { id: "ing", tier: "bold", bonus: 50, text: "End your word with ING",
    test: (w) => w.endsWith("ING"), tip: (w) => `An -ING word is hiding here: “${w}”.` },
  { id: "wick-w", tier: "bold", bonus: 50, text: "Include Wick's letter: W",
    test: (w) => w.includes("W"), tip: (w) => `My letter W is in this rack — “${w}” uses it.` },
  { id: "first-half", tier: "bold", bonus: 65, text: "Use only letters from the first half of the alphabet (A–M)",
    test: (w) => [...w].every((c) => c <= "M"), tip: (w) => `“${w}” never leaves A–M.` },
];

// Pick the two cards offered after a launch: one gentle, one bold, both
// currently satisfiable (the dealer guarantees the rack fits the chosen one).
export function offerWishes(ctx, rng) {
  const ok = WISHES.filter((w) => w.id !== "any" && (w.available ? w.available(ctx) : true));
  const gentle = ok.filter((w) => w.tier === "gentle");
  const bold = ok.filter((w) => w.tier === "bold");
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  return [pick(gentle), pick(bold)];
}
export function wishById(id) { return WISHES.find((w) => w.id === id); }
