// rick16 · CHARACTER PAINTER (master-animated-shorts locked look): shaped off-white head with a lilac side shadow,
// narrow barrel/bell body with baked shade, long curved noodle limbs, round dark mittens, tapered-brow half-oval eyes,
// leaf mouths, near-black warm-brown outline heavier at the bottom. Painted at 2x into a canvas that a 3D card shows.
export const LINE = "#160C0E", HEAD = "#FCF9F4", HEAD_SHADE = "#E2D3DB";
export type Eyes = "rest" | "open" | "shock" | "happy" | "squint" | "pain";
export type Mouth = "leaf" | "smirk" | "o" | "grin" | "teeth" | "squiggle";
export type Face = { eyes: Eyes; mouth: Mouth; brows?: number /* -1 cross … +1 worried */; look?: number /* -1..1 */ };
export type Style = {
  head: "bean" | "square" | "egg"; tilt: number; coat: string; coat2?: string; pants: string; shape: "barrel" | "bell";
  hat?: "bowler" | "tophat" | "visor" | "hardhat" | "cap" | "hood" | null; hatColor?: string; glasses?: boolean; monocle?: boolean; mustache?: boolean;
  tie?: string; bowtie?: string; buttons?: string; faceTint?: string;
  hair?: "short" | "swoop" | "curly" | "bun" | "spiky" | "side" | null; hairColor?: string; beard?: boolean; mask?: boolean; vest?: string;
};
export type Pose = {
  lean: number; bodyX: number; bodyY: number; sq: number; headRot: number; headDX: number; headDY: number;
  armL: [number, number]; armR: [number, number]; // hand offsets from the shoulder (px, +y down), in body space
  footL: number; footR: number; // feet x offsets from the hips (planted)
  face: Face; bag?: number; sweat?: number; steam?: number; rage?: number; pop?: number;
};
export const W = 640, H = 1100, FEET_Y = 1060; // canvas size (2x), feet line

const R = 150; // head radius
const lerpC = (a: string, b: string, t: number) => {
  const p = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`; };

function headPath(g: CanvasRenderingContext2D, kind: Style["head"]) {
  g.beginPath();
  if (kind === "bean") { // broader crown, flatter jaw
    g.moveTo(-1.12 * R, -0.05 * R);
    g.bezierCurveTo(-1.18 * R, -0.95 * R, 1.18 * R, -0.95 * R, 1.12 * R, -0.05 * R);
    g.bezierCurveTo(1.08 * R, 0.62 * R, 0.55 * R, 0.86 * R, 0, 0.86 * R);
    g.bezierCurveTo(-0.55 * R, 0.86 * R, -1.08 * R, 0.62 * R, -1.12 * R, -0.05 * R);
  } else if (kind === "square") {
    const s = 1.02 * R, c = 0.48 * R; g.moveTo(-s + c, -s); g.lineTo(s - c, -s); g.quadraticCurveTo(s, -s, s, -s + c); g.lineTo(s, 0.82 * R - c);
    g.quadraticCurveTo(s, 0.82 * R, s - c, 0.82 * R); g.lineTo(-s + c, 0.82 * R); g.quadraticCurveTo(-s, 0.82 * R, -s, 0.82 * R - c); g.lineTo(-s, -s + c); g.quadraticCurveTo(-s, -s, -s + c, -s);
  } else { // egg, wider at the bottom
    g.moveTo(0, -1.05 * R); g.bezierCurveTo(0.8 * R, -1.05 * R, 1.08 * R, 0.1 * R, 0.98 * R, 0.4 * R);
    g.bezierCurveTo(0.85 * R, 0.92 * R, -0.85 * R, 0.92 * R, -0.98 * R, 0.4 * R); g.bezierCurveTo(-1.08 * R, 0.1 * R, -0.8 * R, -1.05 * R, 0, -1.05 * R);
  }
  g.closePath();
}
/** a tapered stroke (thick in the middle, pointed ends) along a quadratic curve */
function taper(g: CanvasRenderingContext2D, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, w: number) {
  const N = 14, L: [number, number][] = [], Rr: [number, number][] = [];
  for (let i = 0; i <= N; i++) { const t = i / N, a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
    const x = a * x0 + b * cx + c * x1, y = a * y0 + b * cy + c * y1, dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy);
    const n = Math.hypot(dx, dy) || 1, k = w * Math.sin(Math.PI * t) ** 0.8 / 2; L.push([x - dy / n * k, y + dx / n * k]); Rr.push([x + dy / n * k, y - dx / n * k]); }
  g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); Rr.reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill();
}
function leaf(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, rot: number) {
  g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.moveTo(-w / 2, 0); g.quadraticCurveTo(0, -h * 0.35, w / 2, 0); g.quadraticCurveTo(0, h, -w / 2, 0); g.closePath(); g.fill(); g.restore();
}
function face(g: CanvasRenderingContext2D, f: Face, s: Style) {
  g.fillStyle = LINE; g.strokeStyle = LINE; g.lineCap = "round"; g.lineJoin = "round";
  const ey = -0.22 * R, ex = 0.3 * R, lk = (f.look ?? 0) * 0.08 * R, b = f.brows ?? 0;
  for (const sd of [-1, 1]) {
    const x = sd * ex + lk;
    // brow: inner end drops when cross (b<0), rises when worried (b>0)
    const inner = -b * 0.12 * R, outer = b * 0.04 * R;
    const bx0 = x - sd * 0.2 * R, bx1 = x + sd * 0.2 * R, byI = ey - 0.13 * R + inner, byO = ey - 0.13 * R + outer;
    if (f.eyes !== "shock") taper(g, bx0, byI, x, ey - 0.22 * R, bx1, byO, 0.085 * R);
    switch (f.eyes) {
      case "rest": { g.beginPath(); g.moveTo(x - 0.13 * R, ey - 0.07 * R); g.lineTo(x + 0.13 * R, ey - 0.07 * R); g.quadraticCurveTo(x + 0.13 * R, ey + 0.1 * R, x, ey + 0.1 * R); g.quadraticCurveTo(x - 0.13 * R, ey + 0.1 * R, x - 0.13 * R, ey - 0.07 * R); g.fill(); break; }
      case "open": { g.beginPath(); g.ellipse(x + lk * 0.3, ey + 0.01 * R, 0.075 * R, 0.12 * R, 0, 0, Math.PI * 2); g.fill(); break; }
      case "shock": { g.lineWidth = 0.05 * R; g.beginPath(); g.arc(x, ey, 0.16 * R, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(x, ey, 0.045 * R, 0, Math.PI * 2); g.fill();
        taper(g, x - 0.17 * R, ey - 0.3 * R, x, ey - 0.42 * R, x + 0.17 * R, ey - 0.3 * R, 0.07 * R); break; }
      case "happy": { g.lineWidth = 0.055 * R; g.beginPath(); g.arc(x, ey + 0.06 * R, 0.11 * R, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); break; }
      case "squint": { g.lineWidth = 0.055 * R; g.beginPath(); g.moveTo(x - 0.13 * R, ey); g.lineTo(x + 0.13 * R, ey); g.stroke(); break; }
      case "pain": { g.lineWidth = 0.05 * R; g.beginPath(); g.moveTo(x - sd * 0.12 * R, ey - 0.08 * R); g.lineTo(x + sd * 0.08 * R, ey); g.lineTo(x - sd * 0.12 * R, ey + 0.08 * R); g.stroke(); break; }
    }
  }
  if (s.glasses) { g.lineWidth = 0.035 * R; for (const sd of [-1, 1]) { g.beginPath(); g.arc(sd * ex + lk * 0.5, ey, 0.2 * R, 0, Math.PI * 2); g.stroke(); } g.beginPath(); g.moveTo(-ex + 0.2 * R, ey); g.lineTo(ex - 0.2 * R, ey); g.stroke(); }
  if (s.monocle) { g.lineWidth = 0.04 * R; g.strokeStyle = "#C99A2E"; g.beginPath(); g.arc(ex + lk * 0.5, ey, 0.21 * R, 0, Math.PI * 2); g.stroke(); g.lineWidth = 0.015 * R; g.beginPath(); g.moveTo(ex + 0.2 * R, ey + 0.08 * R); g.quadraticCurveTo(ex + 0.4 * R, 0.5 * R, ex + 0.2 * R, 0.9 * R); g.stroke(); g.strokeStyle = LINE; }
  const my = 0.25 * R;
  if (s.mustache) { g.fillStyle = LINE; for (const sd of [-1, 1]) leaf(g, sd * 0.15 * R, my - 0.09 * R, 0.32 * R, 0.16 * R, sd * 0.18); }
  g.fillStyle = LINE;
  switch (f.mouth) {
    case "leaf": leaf(g, 0, my, 0.2 * R, 0.12 * R, 0); break;
    case "smirk": leaf(g, 0.07 * R, my - 0.01 * R, 0.24 * R, 0.1 * R, -0.22); break;
    case "o": g.beginPath(); g.ellipse(0, my + 0.03 * R, 0.07 * R, 0.1 * R, 0, 0, Math.PI * 2); g.fill(); break;
    case "grin": { g.beginPath(); g.moveTo(-0.24 * R, my - 0.04 * R); g.quadraticCurveTo(0, my - 0.02 * R, 0.24 * R, my - 0.04 * R); g.quadraticCurveTo(0, my + 0.3 * R, -0.24 * R, my - 0.04 * R); g.fill();
      g.fillStyle = "#fff"; g.beginPath(); g.moveTo(-0.19 * R, my - 0.02 * R); g.quadraticCurveTo(0, my, 0.19 * R, my - 0.02 * R); g.lineTo(0.17 * R, my + 0.04 * R); g.quadraticCurveTo(0, my + 0.06 * R, -0.17 * R, my + 0.04 * R); g.fill(); break; }
    case "teeth": { g.fillStyle = "#fff"; g.strokeStyle = LINE; g.lineWidth = 0.035 * R; g.beginPath(); g.roundRect(-0.2 * R, my - 0.05 * R, 0.4 * R, 0.16 * R, 0.04 * R); g.fill(); g.stroke();
      g.lineWidth = 0.02 * R; g.beginPath(); g.moveTo(-0.2 * R, my + 0.03 * R); g.lineTo(0.2 * R, my + 0.03 * R); for (let i = -2; i <= 2; i++) { g.moveTo(i * 0.08 * R, my - 0.05 * R); g.lineTo(i * 0.08 * R, my + 0.11 * R); } g.stroke(); break; }
    case "squiggle": { g.lineWidth = 0.04 * R; g.beginPath(); g.moveTo(-0.16 * R, my); for (let i = 1; i <= 4; i++) g.quadraticCurveTo(-0.16 * R + (i - 0.5) * 0.08 * R, my + (i % 2 ? -0.05 : 0.05) * R, -0.16 * R + i * 0.08 * R, my); g.stroke(); break; }
  }
}
/** a noodle limb: a curve from a to b that bows sideways by `bow` px, drawn as outline + fill */
function noodle(g: CanvasRenderingContext2D, ax: number, ay: number, bx: number, by: number, bow: number, w: number, col: string) {
  const mx = (ax + bx) / 2, my = (ay + by) / 2, dx = bx - ax, dy = by - ay, n = Math.hypot(dx, dy) || 1, cx = mx - dy / n * bow * 2, cy = my + dx / n * bow * 2;
  g.lineCap = "round"; g.strokeStyle = LINE; g.lineWidth = w + 17; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(cx, cy, bx, by); g.stroke();
  g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(cx, cy, bx, by); g.stroke();
}
function mitten(g: CanvasRenderingContext2D, x: number, y: number) { g.fillStyle = LINE; g.beginPath(); g.arc(x, y, 0.15 * R, 0, Math.PI * 2); g.fill(); }

export function paint(g: CanvasRenderingContext2D, s: Style, p: Pose) {
  g.clearRect(0, 0, W, H);
  const pop = 1 + (p.pop ?? 0);
  g.save(); g.translate(W / 2, FEET_Y); g.scale(pop, pop);
  // ---- skeleton ----
  const LEG = 0.9 * 2 * R, BODY_H = 1.5 * R, BODY_W = 0.6 * 2.2 * R;
  const hipX = p.bodyX, hipY = -LEG + p.bodyY;
  const lean = (p.lean * Math.PI) / 180, sq = 1 + p.sq;
  // legs (feet planted; knees bow outward when the hips dip)
  const dip = Math.max(0, p.bodyY), kneeBow = 0.12 * R + dip * 0.6;
  noodle(g, hipX - 0.22 * R, hipY, p.footL, -0.02 * R, -kneeBow, 0.17 * R, s.pants);
  noodle(g, hipX + 0.22 * R, hipY, p.footR, -0.02 * R, kneeBow, 0.17 * R, s.pants);
  for (const fx of [p.footL, p.footR]) { g.fillStyle = LINE; g.beginPath(); g.ellipse(fx + (fx < hipX ? -0.08 : 0.08) * R, -0.02 * R, 0.24 * R, 0.11 * R, 0, 0, Math.PI * 2); g.fill(); }
  // body frame
  g.save(); g.translate(hipX, hipY); g.rotate(lean); g.scale(1 / Math.sqrt(sq), sq);
  const bw = BODY_W, bh = BODY_H, top = -bh;
  const bodyPath = () => { g.beginPath();
    if (s.shape === "bell") { g.moveTo(-bw * 0.34, top); g.quadraticCurveTo(-bw * 0.5, top + bh * 0.5, -bw * 0.62, 0); g.quadraticCurveTo(0, bh * 0.1, bw * 0.62, 0); g.quadraticCurveTo(bw * 0.5, top + bh * 0.5, bw * 0.34, top); g.quadraticCurveTo(0, top - bh * 0.06, -bw * 0.34, top); }
    else { g.moveTo(-bw * 0.42, top + bh * 0.05); g.quadraticCurveTo(-bw * 0.58, top + bh * 0.55, -bw * 0.42, 0); g.quadraticCurveTo(0, bh * 0.12, bw * 0.42, 0); g.quadraticCurveTo(bw * 0.58, top + bh * 0.55, bw * 0.42, top + bh * 0.05); g.quadraticCurveTo(0, top - bh * 0.08, -bw * 0.42, top + bh * 0.05); }
    g.closePath(); };
  // shoulders (arms drawn behind? no: in front, after the body)
  bodyPath();
  const gr = g.createLinearGradient(-bw * 0.6, 0, bw * 0.6, 0); gr.addColorStop(0, s.coat); gr.addColorStop(0.62, s.coat); gr.addColorStop(1, lerpC(s.coat, "#1a1020", 0.32));
  g.fillStyle = gr; g.fill(); g.save(); g.clip();
  if (s.coat2) { g.fillStyle = s.coat2; g.beginPath(); g.moveTo(-bw * 0.13, top); g.lineTo(bw * 0.13, top); g.lineTo(0, top + bh * 0.55); g.closePath(); g.fill(); }
  g.restore();
  g.lineWidth = 17; g.strokeStyle = LINE; g.stroke(); // bottom-heavy: second pass on the lower half
  g.save(); g.beginPath(); g.rect(-bw, -bh * 0.35, bw * 2, bh); g.clip(); bodyPath(); g.lineWidth = 24; g.stroke(); g.restore();
  if (s.vest) { g.save(); bodyPath(); g.clip(); g.fillStyle = s.vest; g.fillRect(-bw, top + bh * 0.05, bw * 2, bh); g.fillStyle = "#e9eef2"; g.fillRect(-bw, top + bh * 0.55, bw * 2, bh * 0.08); g.fillStyle = s.coat; g.beginPath(); g.moveTo(-bw * 0.12, top); g.lineTo(bw * 0.12, top); g.lineTo(0, top + bh * 0.45); g.closePath(); g.fill(); g.restore(); bodyPath(); g.lineWidth = 17; g.strokeStyle = LINE; g.stroke(); }
  if (s.tie) { g.fillStyle = s.tie; g.beginPath(); g.moveTo(-0.07 * R, top + 4); g.lineTo(0.07 * R, top + 4); g.lineTo(0.09 * R, top + bh * 0.5); g.lineTo(0, top + bh * 0.6); g.lineTo(-0.09 * R, top + bh * 0.5); g.closePath(); g.fill(); g.lineWidth = 6; g.stroke(); }
  if (s.bowtie) { g.fillStyle = s.bowtie; g.lineWidth = 6; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, top + 0.12 * R); g.lineTo(sd * 0.24 * R, top + 0.01 * R); g.lineTo(sd * 0.24 * R, top + 0.23 * R); g.closePath(); g.fill(); g.stroke(); } }
  if (s.buttons) { g.fillStyle = LINE; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(s.coat2 ? 0.2 * R : 0, top + bh * (0.42 + i * 0.17), 0.045 * R, 0, Math.PI * 2); g.fill(); } }
  // arms from the shoulders
  const shY = top + bh * 0.16, shX = bw * 0.4;
  const armCol = s.coat;
  noodle(g, -shX, shY, -shX + p.armL[0], shY + p.armL[1], -0.13 * R, 0.16 * R, armCol); mitten(g, -shX + p.armL[0], shY + p.armL[1]);
  noodle(g, shX, shY, shX + p.armR[0], shY + p.armR[1], 0.13 * R, 0.16 * R, armCol); mitten(g, shX + p.armR[0], shY + p.armR[1]);
  if ((p.bag ?? 0) > 0.5) { const hx = shX + p.armR[0], hy = shY + p.armR[1]; g.fillStyle = "#CDB17A"; g.strokeStyle = LINE; g.lineWidth = 12;
    g.beginPath(); g.moveTo(hx - 0.12 * R, hy + 0.05 * R); g.quadraticCurveTo(hx - 0.6 * R, hy + 0.5 * R, hx - 0.35 * R, hy + 0.85 * R); g.quadraticCurveTo(hx, hy + 1.0 * R, hx + 0.35 * R, hy + 0.85 * R); g.quadraticCurveTo(hx + 0.6 * R, hy + 0.5 * R, hx + 0.12 * R, hy + 0.05 * R); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#1f6b3a"; g.font = `bold ${0.42 * R}px Arial Black, Arial`; g.textAlign = "center"; g.fillText("$", hx, hy + 0.7 * R); mitten(g, hx, hy); }
  // head
  g.save(); g.translate(p.headDX, top - 0.78 * R + p.headDY); g.rotate(((s.tilt + p.headRot) * Math.PI) / 180);
  headPath(g, s.head); const base = p.rage ? lerpC(HEAD, "#B85FA8", Math.min(1, p.rage)) : (s.faceTint ?? HEAD); g.fillStyle = base; g.fill();
  g.save(); g.clip(); const sh = g.createLinearGradient(0.55 * R, 0, 1.15 * R, 0.35 * R); sh.addColorStop(0, "rgba(226,211,219,0)"); sh.addColorStop(0.45, HEAD_SHADE); sh.addColorStop(1, HEAD_SHADE);
  g.fillStyle = p.rage ? "rgba(120,40,110,0.45)" : sh; g.beginPath(); g.ellipse(0.95 * R, 0.25 * R, 0.6 * R, 0.95 * R, -0.3, 0, Math.PI * 2); g.fill();
  g.fillStyle = p.rage ? "rgba(120,40,110,0.3)" : "rgba(226,211,219,0.8)"; g.beginPath(); g.ellipse(0.15 * R, 0.95 * R, 0.9 * R, 0.22 * R, 0, 0, Math.PI * 2); g.fill(); g.restore();
  headPath(g, s.head); g.lineWidth = 0.1 * R; g.strokeStyle = LINE; g.stroke();
  g.save(); headPath(g, s.head); g.clip(); g.beginPath(); g.rect(-2 * R, 0.25 * R, 4 * R, 2 * R); g.clip(); headPath(g, s.head); g.lineWidth = 0.15 * R; g.stroke(); g.restore();
  // hair sits on the crown, under any hat
  if (s.hair && s.hat !== "hood") { const hc2 = s.hairColor ?? "#2a1d16"; g.fillStyle = hc2; g.strokeStyle = LINE; g.lineWidth = 0.07 * R; g.beginPath();
    if (s.hair === "short") { g.moveTo(-1.05 * R, -0.25 * R); g.quadraticCurveTo(-1.1 * R, -1.0 * R, 0, -0.98 * R); g.quadraticCurveTo(1.1 * R, -1.0 * R, 1.05 * R, -0.25 * R); g.quadraticCurveTo(0.6 * R, -0.62 * R, 0, -0.6 * R); g.quadraticCurveTo(-0.6 * R, -0.62 * R, -1.05 * R, -0.25 * R); }
    if (s.hair === "swoop") { g.moveTo(-1.08 * R, -0.2 * R); g.quadraticCurveTo(-1.0 * R, -1.15 * R, 0.3 * R, -1.02 * R); g.quadraticCurveTo(1.25 * R, -0.85 * R, 1.08 * R, -0.3 * R); g.quadraticCurveTo(0.2 * R, -0.75 * R, -0.3 * R, -0.45 * R); g.quadraticCurveTo(-0.8 * R, -0.5 * R, -1.08 * R, -0.2 * R); }
    if (s.hair === "side") { g.moveTo(-1.08 * R, -0.15 * R); g.quadraticCurveTo(-1.1 * R, -1.05 * R, 0, -1.0 * R); g.quadraticCurveTo(1.1 * R, -1.0 * R, 1.08 * R, -0.15 * R); g.lineTo(0.95 * R, -0.5 * R); g.quadraticCurveTo(-0.2 * R, -0.82 * R, -0.35 * R, -0.5 * R); g.quadraticCurveTo(-0.8 * R, -0.62 * R, -1.08 * R, -0.15 * R); }
    if (s.hair === "spiky") { g.moveTo(-1.05 * R, -0.3 * R); for (let i = 0; i <= 8; i++) { const a = Math.PI + (i / 8) * Math.PI, rr = i % 2 ? 1.28 : 0.98; g.lineTo(Math.cos(a) * rr * R, Math.sin(a) * rr * R * 0.95 - 0.08 * R); } g.lineTo(1.05 * R, -0.3 * R); g.quadraticCurveTo(0, -0.7 * R, -1.05 * R, -0.3 * R); }
    if (s.hair === "curly") { for (let i = 0; i < 9; i++) { const a = Math.PI * 1.05 + (i / 8) * Math.PI * 0.9; g.moveTo(Math.cos(a) * 0.95 * R + 0.24 * R, Math.sin(a) * 0.9 * R); g.arc(Math.cos(a) * 0.95 * R, Math.sin(a) * 0.9 * R, 0.24 * R, 0, Math.PI * 2); } }
    if (s.hair === "bun") { g.moveTo(-1.05 * R, -0.2 * R); g.quadraticCurveTo(-1.1 * R, -1.0 * R, 0, -0.98 * R); g.quadraticCurveTo(1.1 * R, -1.0 * R, 1.05 * R, -0.2 * R); g.quadraticCurveTo(0.6 * R, -0.65 * R, 0, -0.62 * R); g.quadraticCurveTo(-0.6 * R, -0.65 * R, -1.05 * R, -0.2 * R); g.moveTo(0.35 * R, -1.15 * R); g.arc(0, -1.15 * R, 0.35 * R, 0, Math.PI * 2); }
    g.fill(); g.stroke(); }
  if (s.beard) { g.fillStyle = s.hairColor ?? "#2a1d16"; g.strokeStyle = LINE; g.lineWidth = 0.05 * R; g.beginPath(); g.moveTo(-0.85 * R, 0.2 * R); g.quadraticCurveTo(-0.6 * R, 0.95 * R, 0, 0.95 * R); g.quadraticCurveTo(0.6 * R, 0.95 * R, 0.85 * R, 0.2 * R); g.quadraticCurveTo(0.5 * R, 0.55 * R, 0, 0.5 * R); g.quadraticCurveTo(-0.5 * R, 0.55 * R, -0.85 * R, 0.2 * R); g.fill(); g.stroke(); }
  if (s.hat === "hood") { g.fillStyle = s.hatColor ?? "#f4f4f2"; g.strokeStyle = LINE; g.lineWidth = 0.08 * R; g.beginPath(); g.ellipse(0, -0.05 * R, 1.25 * R, 1.1 * R, 0, 0, Math.PI * 2); g.ellipse(0, -0.05 * R, 0.82 * R, 0.62 * R, 0, 0, Math.PI * 2, true); g.fill("evenodd"); g.stroke(); }
  face(g, p.face, s);
  if (s.mask) { g.fillStyle = "#e9eef2"; g.strokeStyle = LINE; g.lineWidth = 0.05 * R; g.beginPath(); g.roundRect(-0.5 * R, 0.08 * R, 1.0 * R, 0.42 * R, 0.15 * R); g.fill(); g.stroke(); }
  // hats
  const hc = s.hatColor ?? "#222";
  g.fillStyle = hc; g.strokeStyle = LINE; g.lineWidth = 0.07 * R;
  if (s.hat === "bowler") { g.beginPath(); g.ellipse(0, -0.72 * R, 0.95 * R, 0.14 * R, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -0.75 * R, 0.6 * R, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); }
  if (s.hat === "tophat") { g.beginPath(); g.ellipse(0, -0.78 * R, 0.9 * R, 0.13 * R, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.beginPath(); g.rect(-0.52 * R, -1.75 * R, 1.04 * R, 0.98 * R); g.fill(); g.stroke(); g.fillStyle = "#8a1d1d"; g.fillRect(-0.5 * R, -0.98 * R, 1.0 * R, 0.16 * R); }
  if (s.hat === "hardhat") { g.fillStyle = s.hatColor ?? "#f2c230"; g.beginPath(); g.arc(0, -0.62 * R, 0.85 * R, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, -0.6 * R, 1.12 * R, 0.13 * R, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -1.45 * R); g.lineTo(0, -0.7 * R); g.stroke(); }
  if (s.hat === "cap") { g.fillStyle = s.hatColor ?? "#1e3a6e"; g.beginPath(); g.arc(0, -0.6 * R, 0.9 * R, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0.1 * R, -0.62 * R); g.quadraticCurveTo(1.2 * R, -0.75 * R, 1.35 * R, -0.5 * R); g.lineTo(0.2 * R, -0.5 * R); g.closePath(); g.fill(); g.stroke(); }
  if (s.hat === "visor") { g.fillStyle = "rgba(40,150,90,0.85)"; g.beginPath(); g.moveTo(-0.9 * R, -0.5 * R); g.quadraticCurveTo(0, -0.75 * R, 0.9 * R, -0.5 * R); g.lineTo(1.05 * R, -0.3 * R); g.quadraticCurveTo(0, -0.5 * R, -1.05 * R, -0.3 * R); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 0.05 * R; g.beginPath(); g.moveTo(-1.0 * R, -0.42 * R); g.quadraticCurveTo(0, -1.05 * R, 1.0 * R, -0.42 * R); g.stroke(); }
  // comic accents
  if ((p.sweat ?? 0) > 0) { const k = p.sweat!; g.fillStyle = "#8fd3ff"; g.strokeStyle = LINE; g.lineWidth = 0.03 * R; const sx = -0.95 * R, sy = -0.35 * R + k * 0.3 * R; g.beginPath(); g.moveTo(sx, sy - 0.18 * R); g.quadraticCurveTo(sx + 0.13 * R, sy + 0.02 * R, sx, sy + 0.1 * R); g.quadraticCurveTo(sx - 0.13 * R, sy + 0.02 * R, sx, sy - 0.18 * R); g.fill(); g.stroke(); }
  if ((p.steam ?? 0) > 0) { const k = p.steam!; g.fillStyle = "rgba(255,255,255,0.92)"; g.strokeStyle = LINE; g.lineWidth = 0.03 * R;
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const t = (k * 3 + i / 3) % 1; g.globalAlpha = 1 - t; g.beginPath(); g.arc(sd * (0.75 + 0.3 * t) * R, (-1.0 - 0.9 * t) * R, (0.12 + 0.12 * t) * R, 0, Math.PI * 2); g.fill(); g.stroke(); } g.globalAlpha = 1; }
  g.restore(); // head
  g.restore(); // body frame
  g.restore();
}
