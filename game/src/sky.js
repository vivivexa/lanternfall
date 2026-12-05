// sky.js — the festival sky on canvas: stars, a moon, distant rooftops,
// twelve lantern slots that fill as the player scores, and the launch
// animation that carries each new lantern up to its slot.
const SLOT_POS = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) SLOT_POS.push({ x: 0.14 + c * 0.24, y: 0.20 + r * 0.22 });

export class Sky {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.lanterns = []; // { word, golden, x, y, phase }
    this.flying = null;
    this.stars = Array.from({ length: 140 }, (_, i) => ({
      x: ((i * 37.7) % 100) / 100, y: ((i * 53.3) % 70) / 100, r: 0.6 + ((i * 7) % 10) / 6, tw: (i % 9) / 9,
    }));
    this.t = 0;
    this.resize();
    window.addEventListener("resize", () => this.resize());
  }
  resize() {
    const r = this.canvas.parentElement.getBoundingClientRect();
    this.canvas.width = Math.max(320, Math.floor(r.width));
    this.canvas.height = Math.max(240, Math.floor(r.height));
  }
  launch(word, golden) {
    const idx = this.lanterns.length;
    const slot = SLOT_POS[idx];
    this.flying = { word, golden, t: 0, slot, idx };
  }
  settleAll(list, constellations = []) {
    this.lanterns = list.map((l, i) => ({ ...l, x: SLOT_POS[i].x, y: SLOT_POS[i].y, phase: i * 0.7 }));
    this.constellations = constellations;
    this.flying = null;
  }
  drawLantern(x, y, s, golden, word, glow) {
    const c = this.ctx;
    c.save();
    c.translate(x, y);
    const grad = c.createRadialGradient(0, 0, 2, 0, 0, s * 1.9);
    grad.addColorStop(0, golden ? "rgba(255,225,77,.55)" : "rgba(255,179,71,.45)");
    grad.addColorStop(1, "rgba(255,179,71,0)");
    c.fillStyle = grad;
    c.beginPath(); c.arc(0, 0, s * 1.9, 0, Math.PI * 2); c.fill();
    c.fillStyle = golden ? "#ffe14d" : "#ffb347";
    c.strokeStyle = "#8a5a00"; c.lineWidth = 1.4;
    c.beginPath(); c.ellipse(0, 0, s * 0.72, s * 0.92, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.strokeStyle = "rgba(138,90,0,.55)";
    for (const dx of [-0.38, 0, 0.38]) {
      c.beginPath(); c.ellipse(dx * s, 0, s * 0.18, s * 0.92, 0, 0, Math.PI * 2); c.stroke();
    }
    c.fillStyle = "#7a4d00";
    c.fillRect(-s * 0.3, -s * 1.06, s * 0.6, s * 0.16);
    c.fillRect(-s * 0.3, s * 0.9, s * 0.6, s * 0.16);
    c.strokeStyle = "#ffd98a"; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(0, s * 1.06); c.lineTo(0, s * 1.5); c.stroke();
    c.fillStyle = "#ff7a9e";
    c.beginPath(); c.moveTo(-s * 0.14, s * 1.5); c.lineTo(s * 0.14, s * 1.5); c.lineTo(0, s * 1.95); c.closePath(); c.fill();
    if (word) {
      c.font = `800 ${Math.max(11, s * 0.52)}px "Segoe UI", sans-serif`;
      c.textAlign = "center";
      c.fillStyle = "rgba(10,14,40,.75)";
      const wdt = c.measureText(word).width + 12;
      c.beginPath(); c.roundRect(-wdt / 2, s * 2.05, wdt, s * 0.78, 6); c.fill();
      c.fillStyle = "#ffe9b0";
      c.fillText(word, 0, s * 2.05 + s * 0.58);
    }
    c.restore();
  }
  frame() {
    this.t += 0.016;
    const { ctx: c, canvas } = this;
    const W = canvas.width, H = canvas.height;
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#0d1230"); sky.addColorStop(0.6, "#17204d"); sky.addColorStop(1, "#232a5e");
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    for (const s of this.stars) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(this.t * 1.4 + s.tw * 6.28));
      c.fillStyle = `rgba(255,246,224,${a})`;
      c.beginPath(); c.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2); c.fill();
    }
    // moon
    c.fillStyle = "#fff3c4";
    c.beginPath(); c.arc(W * 0.88, H * 0.12, 26, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#17204d";
    c.beginPath(); c.arc(W * 0.88 + 12, H * 0.12 - 6, 22, 0, Math.PI * 2); c.fill();
    // empty slots
    for (let i = this.lanterns.length + (this.flying ? 1 : 0); i < 12; i++) {
      const p = SLOT_POS[i];
      c.strokeStyle = "rgba(255,217,138,.35)"; c.setLineDash([4, 5]); c.lineWidth = 1.4;
      c.beginPath(); c.ellipse(p.x * W, p.y * H, 16, 20, 0, 0, Math.PI * 2); c.stroke();
      c.setLineDash([]);
    }
    // constellation lines (completed Grand Wishes) + chain links
    const pos = (i) => ({ x: this.lanterns[i].x * W, y: this.lanterns[i].y * H + Math.sin(this.t * 0.9 + this.lanterns[i].phase) * 4 });
    for (const con of this.constellations || []) {
      c.strokeStyle = "rgba(255,225,77,.75)"; c.lineWidth = 2; c.setLineDash([]);
      c.beginPath();
      con.lanternIdx.forEach((li, k) => { const p = pos(li); if (k === 0) c.moveTo(p.x, p.y); else c.lineTo(p.x, p.y); });
      c.stroke();
      const mid = pos(con.lanternIdx[1] ?? con.lanternIdx[0]);
      c.font = "800 13px \"Segoe UI\", sans-serif"; c.textAlign = "center";
      c.fillStyle = "#ffe14d";
      c.fillText("✦ " + con.name, mid.x, mid.y - 34);
    }
    c.strokeStyle = "rgba(143,242,223,.5)"; c.lineWidth = 1.6; c.setLineDash([5, 4]);
    for (let i = 1; i < this.lanterns.length; i++) {
      if (this.lanterns[i].chained) { const a = pos(i - 1), b = pos(i); c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
    }
    c.setLineDash([]);
    // settled lanterns
    for (const l of this.lanterns) {
      const bob = Math.sin(this.t * 0.9 + l.phase) * 4;
      this.drawLantern(l.x * W, l.y * H + bob, 21, l.golden, l.word, 1);
    }
    // flying lantern
    if (this.flying) {
      const f = this.flying;
      f.t += 0.012;
      const e = 1 - Math.pow(1 - Math.min(f.t, 1), 3);
      const x = W * 0.5 + (f.slot.x * W - W * 0.5) * e;
      const y = H * 1.02 + (f.slot.y * H - H * 1.02) * e;
      this.drawLantern(x, y, 21, f.golden, f.word, 1);
      if (f.t >= 1) {
        this.lanterns.push({ word: f.word, golden: f.golden, x: f.slot.x, y: f.slot.y, phase: f.idx * 0.7 });
        this.flying = null;
      }
    }
    // rooftops
    c.fillStyle = "#0a0e28";
    c.beginPath();
    c.moveTo(0, H);
    const roofs = [[0, .9], [.08, .86], [.16, .9], [.24, .84], [.34, .9], [.44, .87], [.54, .91], [.64, .85], [.74, .9], [.84, .87], [.93, .9], [1, .88]];
    for (const [rx, ry] of roofs) c.lineTo(rx * W, ry * H);
    c.lineTo(W, H); c.closePath(); c.fill();
    c.fillStyle = "#ffd98a";
    for (let i = 0; i < 26; i++) {
      const wx = ((i * 41.3) % 100) / 100 * W, wy = H * (0.9 + ((i * 13) % 7) / 100);
      if (i % 3 !== 0) c.fillRect(wx, wy, 5, 7);
    }
    requestAnimationFrame(() => this.frame());
  }
  start() { requestAnimationFrame(() => this.frame()); }
}
