import { BLOW_FX, areaOf, playBlow } from "./blowFx";
import { isBlow, type FoeSkill } from "./foes";
import { boom, cut, dot, later, line, orb, oval, ray, repeat, ring, slam, stamp, type Fx, type Spot } from "./heroes/kit";

/** Golpes dos inimigos: o aviso enquanto preparam e o efeito quando sai. As regras ficam em `engine.ts`. */

const TOXIC = "#b8e02a", BLUE = "#7fe9ff", FIRE = "#ff8a3c", VIOLET = "#c77dff";
/** Até onde vai a área marcada no chão, em pixels do palco. */
const AREA: Partial<Record<FoeSkill, number>> = { boom: 74, thorns: 52, slam: 120 };

/** Aviso no chão ou no corpo; `tip` é de onde o golpe sai. */
export function warn(fx: Fx, skill: FoeSkill, life: number, self: () => Spot, tip: () => Spot, big: boolean) {
  const r = isBlow(skill) ? areaOf(skill, fx.width) : AREA[skill];
  if (r) {
    const reach = big && skill === "boom" ? r * 1.5 : r;
    fx.paint(life, (g, k) => { const s = self(), blink = 0.35 + 0.3 * Math.abs(Math.sin(k * k * 26)); oval(g, s.x - reach * 0.35, s.ground, reach, 9, "#ff3a2e", 0.14 + 0.12 * k); oval(g, s.x - reach * 0.35, s.ground, reach, 9, "#ff6a4a", blink, 1); oval(g, s.x - reach * 0.35, s.ground, reach * k, 9 * k, "#ffb08a", 0.7, 1); }, "under");
  }
  const c = isBlow(skill) ? BLOW_FX[skill].c : skill === "beam" ? VIOLET : skill === "sludge" || skill === "mines" || skill === "thorns" ? TOXIC : skill === "laser" ? BLUE : FIRE;
  // luz que junta na ponta
  fx.paint(life, (g, k) => { const t = tip(); fx.glow(g, t.x, t.y, 8 + k * (skill === "beam" ? 34 : 16), c, 0.35 + k * 0.5); for (let i = 0; i < 6; i++) { const a = i * 1.05 + k * 5, d = (1 - ((k * 3 + i / 6) % 1)) * 20; dot(g, t.x + Math.cos(a) * d, t.y + Math.sin(a) * d, 1, 1, c, 0.9); } });
  if (skill === "books") fx.paint(life, (g, k) => { const s = self(); for (let i = 0; i < 6; i++) { const a = i * 1.047 + k * 5; book(g, s.x + Math.cos(a) * 24, s.y + Math.sin(a) * 9, i); } });
}

const book = (g: CanvasRenderingContext2D, x: number, y: number, i: number, a = 1) => { dot(g, x - 4, y - 3, 8, 6, ["#7d3a34", "#2f6d5a", "#b0563a"][i % 3], a); dot(g, x - 3, y - 2, 6, 1, "#efe6cc", a); dot(g, x - 4, y + 2, 8, 1, "#efe6cc", a); };
const NOTE = ["..nn", "..n.n", "..n..", "nnn..", "nnn.."];

/** O golpe em si. `to` são os heróis atingidos. */
export function release(fx: Fx, skill: FoeSkill, tip: Spot, self: Spot, to: Spot[], big: boolean) {
  if (isBlow(skill)) { playBlow(fx, skill, tip, self, to); return; }
  const front = to[0] ?? { ...self, x: self.x - 80 };
  switch (skill) {
    case "sludge":
      for (const t of to) orb(fx, tip, t, { c: TOXIC, core: "#f0ffb0", r: big ? 5 : 4, time: 0.45, arc: 34, boom: 10 });
      // poça que fica borbulhando
      for (const t of to) later(fx, 0.45, 1.6, (g, k) => { const a = Math.min(1, (1 - k) * 3); oval(g, t.x, t.ground, 20, 5, "#5f7a16", 0.75 * a); oval(g, t.x - 2, t.ground - 1, 15, 3, TOXIC, 0.7 * a); for (let i = 0; i < 4; i++) { const q = (k * 3 + i / 4) % 1; dot(g, t.x - 13 + i * 8, t.ground - q * 9, 2, 2, "#e6ff8a", (1 - q) * a); } }, "under");
      break;
    case "laser": {
      // o raio varre do alvo mais longe até o mais perto e deixa fogo no chão
      const a = Math.min(...to.map((t) => t.x), front.x) - 12, b = Math.max(...to.map((t) => t.x), front.x) + 14, y = front.ground;
      fx.paint(0.65, (g, k) => { const x = a + (b - a) * Math.min(1, k * 1.25); ray(fx, g, tip.x, tip.y, x, y - 3, big ? 4 : 3, BLUE, Math.min(1, (1 - k) * 4)); });
      fx.paint(1.5, (g, k) => { for (let x = a, i = 0; x < b; x += 7, i++) { if ((x - a) / (b - a) > k * 2.6) break; const h = 4 + Math.abs(Math.sin(k * 30 + i)) * 6, q = Math.min(1, (1 - k) * 2.5); dot(g, x, y - h, 3, h, "#3fa8ff", 0.7 * q); dot(g, x + 1, y - h * 0.6, 2, h * 0.6, "#e6fbff", 0.9 * q); } }, "under");
      break;
    }
    case "boom": boom(fx, self.x, self.y, big ? 52 : 38, FIRE); ring(fx, self.x - 20, self.ground, big ? 110 : 76, "#ffb04a", 0.45); fx.burst(self.x, self.y, "#ff7a3c", 30, 130, { g: 160 }); fx.burst(self.x, self.y, "#4a4a55", 16, 90, { g: 200 }); fx.shake(big ? 0.45 : 0.3); break;
    case "books": repeat(fx, 6, 0.09, (i) => { const x0 = self.x + (i - 3) * 6, y0 = self.y - 22 - (i % 2) * 6; fx.paint(0.24, (g, k) => book(g, x0 + (front.x - x0) * k, y0 + (front.y - y0) * k - Math.sin(k * Math.PI) * 18, i)); later(fx, 0.24, 0.2, (g, k) => { dot(g, front.x - 6 + i * 2, front.y - 6 - k * 8, 3, 2, "#efe6cc", 1 - k); }); }); break;
    case "rockets": for (let i = 0; i < (big ? 5 : 3); i++) { const t = to[i % Math.max(1, to.length)] ?? front, c = ["#ff5a4a", "#ffd23f", "#6fe0ff", "#c77dff", "#7dff9a"][i]; orb(fx, { ...tip, y: tip.y - 6 }, t, { c, core: "#ffffff", r: 2.4, time: 0.42, arc: 40 + i * 8, wait: i * 0.18, boom: 8 }); later(fx, 0.42 + i * 0.18, 0.4, (g, k) => { for (let j = 0; j < 10; j++) { const a = j * 0.63, d = 4 + k * 20; dot(g, t.x + Math.cos(a) * d, t.y + Math.sin(a) * d + k * k * 8, 2, 2, j % 2 ? c : "#fff6d8", 1 - k); } }); } break;
    case "mines": for (const t of to) for (let i = 0; i < (big ? 4 : 3); i++) { const at = { ...t, x: t.x - 14 + i * 11, y: t.ground - 2 }; orb(fx, tip, at, { c: "#8fd04a", core: "#e6ff9a", r: 3, time: 0.4 + i * 0.05, arc: 30, boom: 0 }); later(fx, 0.6, 0.8, (g, k) => { oval(g, at.x, at.ground - 6 - k * 8, 7 + k * 9, 5 + k * 5, "#8fd04a", 0.42 * (1 - k)); oval(g, at.x - 2, at.ground - 8 - k * 9, 4 + k * 5, 3 + k * 3, "#e0ffa0", 0.45 * (1 - k)); }); } break;
    case "thorns": repeat(fx, 6, 0.03, (i) => { const x = self.x - 10 - i * 11, h = 26 - Math.abs(i - 2) * 4; fx.paint(0.5, (g, k) => { const q = Math.min(1, k * 6) * Math.min(1, (1 - k) * 4) * h; line(g, x + 4, self.ground, x - 2, self.ground - q, 3, "#5a4030"); line(g, x + 4, self.ground, x - 2, self.ground - q, 1, "#c8a06a"); dot(g, x - 3, self.ground - q - 1, 2, 2, "#ffe0a0"); }); }); fx.burst(self.x - 34, self.ground, "#7a5a3a", 14, 80, { g: 200 }); break;
    // ---------- chefões ----------
    case "beam": fx.paint(1.75, (g, k) => { const a = Math.min(1, k * 14, (1 - k) * 7), wob = Math.sin(k * 60) * 1.5; for (const [w, c, q] of [[13, "#7a2ad8", 0.35], [8, VIOLET, 0.75], [3, "#ffffff", 1]] as const) line(g, tip.x, tip.y, front.x, front.y + wob, w * (0.8 + 0.2 * Math.sin(k * 90)), c, q * a); fx.glow(g, tip.x, tip.y, 26, VIOLET, 0.9 * a); fx.glow(g, front.x, front.y, 24, "#f0b0ff", 0.8 * a); }); repeat(fx, 6, 0.3, () => fx.burst(front.x, front.y, "#e6b0ff", 6, 70, { add: true })); fx.shake(0.5); break;
    case "slam": slam(fx, self.x - 34, self.ground, 120, "#d8e07a"); for (const t of to) repeat(fx, 3, 0.05, (i) => { const x = t.x - 9 + i * 9; fx.paint(0.55, (g, k) => { const h = Math.min(1, k * 6) * Math.min(1, (1 - k) * 4) * (34 - Math.abs(i - 1) * 8), b = Math.sin(k * 10) * 3; line(g, x, t.ground + 2, x + b, t.ground - h, 5, "#4a5a24"); line(g, x, t.ground + 2, x + b, t.ground - h, 3, "#c2cc4a"); dot(g, x + b - 1, t.ground - h - 2, 3, 3, "#f0f4a0"); }); }); break;
    case "serenade": for (const [j, t] of to.entries()) repeat(fx, 3, 0.4, (i) => { const c = ["#ff8a5c", "#ffd98a", "#ff5a6a"][(i + j) % 3]; fx.paint(0.42, (g, k) => { const x = tip.x + (t.x - tip.x) * k, y = tip.y + (t.y - tip.y) * k + Math.sin(k * 9 + j) * 9; stamp(g, x - 3, y - 3, NOTE, { n: c }); fx.glow(g, x, y, 11, c, 0.4); }); }); ring(fx, self.x, self.ground, 70, "#ff8a5c", 0.7); break;
    case "crows": break;
  }
}

/** Garras ou pancada de perto. */
export function claws(fx: Fx, at: Spot, big: boolean, c = "#fff0dc") { for (let i = 0; i < (big ? 3 : 2); i++) cut(fx, at.x + 2, at.y - 5 + i * 6, big ? 26 : 17, 2.5, c, i * 0.02); }
