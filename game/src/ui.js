// ui.js — renders state into the DOM and forwards input events.
// All rules live in state.js; this file only paints and listens.
import { LETTER_POINTS } from "./rack.js";
import { pickedWord, preview, wickTip, GOAL } from "./state.js";

const $ = (id) => document.getElementById(id);

export function render(state, sky) {
  $("hud-score").textContent = state.score;
  $("hud-streak").textContent = "×" + (1 + 0.25 * Math.min(state.streak, 8)).toFixed(2).replace(/0$/, "");
  $("hud-candles").textContent = "🕯️".repeat(state.candles) + "💨".repeat(3 - state.candles);
  $("hud-hints").textContent = "💡" + state.hints;
  $("sky-count").textContent = `🏮 ${state.lanterns.length} / ${GOAL} lanterns lit`;

  const card = $("wish-card");
  card.classList.toggle("bold", state.wish.tier === "bold");
  $("wish-tier").textContent = state.wish.tier === "bold" ? "🔥 Bold wish" : "✨ Gentle wish";
  $("wish-text").textContent = state.wish.text;
  $("wish-bonus").textContent = `Bonus +${state.wish.bonus} · the rack always hides a word that works`;

  const gc = $("grand-card");
  if (state.grand) {
    gc.style.display = "block";
    $("grand-tier").textContent = `✦ Grand Wish · ${state.grand.name} — a 3-lantern quest`;
    $("grand-text").textContent = state.grand.text;
    $("grand-pips").textContent = "●".repeat(state.grand.progress) + "○".repeat(state.grand.need - state.grand.progress) + `  ${state.grand.progress}/3 · finish for +150 & a constellation`;
  } else gc.style.display = "none";

  // tray
  const tray = $("tray");
  tray.innerHTML = "";
  if (state.picked.length === 0) {
    tray.innerHTML = '<span class="placeholder">tap letter tiles below…</span>';
  } else {
    for (const id of state.picked) {
      const t = state.rack[id];
      const d = document.createElement("div");
      d.className = "tray-tile flame-" + t.flame + ("JQXZ".includes(t.letter) ? " golden" : "");
      d.textContent = t.letter;
      d.title = "click to remove";
      d.onclick = () => window.__lf.unpick(id);
      tray.appendChild(d);
    }
  }

  // preview checklist
  const pv = preview(state);
  const mark = (id, stateName, label) => {
    const m = $(id + "-mark");
    m.className = "pv-mark " + (stateName === "ok" ? "pv-ok" : stateName === "no" ? "pv-no" : "pv-idle");
    m.textContent = stateName === "ok" ? "✓" : stateName === "no" ? "✗" : "?";
    $(id).textContent = label;
  };
  const chainLabel = () => {
    if (!state.lastWord) return "Chain: start with the last letter of your previous word";
    const need = state.lastWord[state.lastWord.length - 1];
    if (pv.chained) return `Chain ×${state.chain + 1}! Starts with ${need} (end of ${state.lastWord}) +${pv.chainBonus} pts`;
    return `Chain: start with ${need} (end of ${state.lastWord}) for bonus`;
  };
  if (pv.word.length === 0) {
    mark("pv-dict", "idle", "In the word list");
    mark("pv-wish", "idle", "Meets the wish");
    mark("pv-flame", "idle", "Flame colours & golden letters");
    mark("pv-chain", "idle", chainLabel());
    $("pv-score").textContent = "";
  } else {
    mark("pv-dict", pv.inDict ? "ok" : "no", pv.inDict ? `“${pv.word}” is in the word list` : `“${pv.word}” is not in the word list`);
    mark("pv-wish", pv.meetsWish ? "ok" : "no", pv.meetsWish ? "Meets the wish" : "Breaks the wish — launching burns a candle 🕯️");
    const flames = [...pv.colors].join(" + ") || "none";
    mark("pv-flame", pv.golden || pv.colors.size >= 2 ? "ok" : "idle",
      `Flames: ${flames}${pv.golden ? " · ★ golden letter!" : ""}${state.grand ? (pv.grandOk ? " · ✦ advances the Grand Wish" : " · ✦ Grand Wish not advanced") : ""}`);
    mark("pv-chain", pv.chained ? "ok" : "idle", chainLabel());
    $("pv-score").textContent = pv.score ? `🏮 +${pv.score.total + pv.chainBonus} pts` : "";
  }
  $("btn-launch").disabled = !(pv.word.length >= 3 && state.phase === "playing");

  // rack
  const rack = $("rack");
  rack.innerHTML = "";
  for (const t of state.rack) {
    const b = document.createElement("button");
    b.className = "tile flame-" + t.flame + ("JQXZ".includes(t.letter) ? " golden" : "") + (state.picked.includes(t.id) ? " used" : "");
    b.innerHTML = `${t.letter}<span class="pts">${LETTER_POINTS[t.letter]}</span>`;
    b.onclick = () => window.__lf.pick(t.id);
    rack.appendChild(b);
  }

  $("wick-text").textContent = wickTip(state);

  // wish choice overlay
  const ov = $("ov-wish");
  if (state.phase === "choosing") {
    const box = $("wish-choices");
    box.innerHTML = "";
    for (const w of state.offered) {
      const b = document.createElement("button");
      b.className = "wish-choice" + (w.tier === "bold" ? " bold" : "");
      b.innerHTML = `<div class="tier">${w.tier === "bold" ? "🔥 Bold wish" : "✨ Gentle wish"}</div><div class="wtext">${w.text}</div><div class="wbonus">Bonus +${w.bonus} pts</div>`;
      b.onclick = () => window.__lf.choose(w.id);
      box.appendChild(b);
    }
    ov.classList.add("show");
  } else ov.classList.remove("show");

  // end overlay
  const end = $("ov-end");
  if (state.phase === "won" || state.phase === "lost") {
    $("end-title").textContent = state.phase === "won" ? "🎆 The sky is full — you win!" : "🕯️ The candles are out…";
    $("end-text").textContent = state.phase === "won"
      ? `All 12 lanterns lit! Final score ${state.score} · best streak ×${(1 + 0.25 * Math.min(state.bestStreak, 8)).toFixed(2)} · candles left ${state.candles}.`
      : `Three wishes broken and the last candle died. You lit ${state.lanterns.length} of 12 lanterns for ${state.score} points.`;
    $("end-words").innerHTML = "<b>Your lanterns:</b> " + (state.lanterns.map((l) => (l.golden ? "★" : "") + l.word).join(" · ") || "none yet");
    end.classList.add("show");
  } else end.classList.remove("show");
}

export function toast(text, ms = 2200) {
  const t = $("toast");
  t.textContent = text;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), ms);
}
export function shakeTray() {
  const tray = $("tray");
  tray.classList.remove("shake");
  void tray.offsetWidth;
  tray.classList.add("shake");
}
