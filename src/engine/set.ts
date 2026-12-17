// rick16 · THE SET: an after-hours counting room of a whiskey company (own design). Real 3D materials from procedural
// canvas textures with bump maps, RoomEnvironment at ~0.2, ACES, warm practical lamps (spot shadow + point fill + glow sprite),
// dark gradient strips where surfaces meet. No bloom, no grade, no vignette, no DOF.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export const HAND = "'Kalam', 'Comic Sans MS', cursive", BLOCK = "'Archivo Black', 'Arial Black', Arial";
export let seed = 7; export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export const cv = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!); return c; };
export const tex = (c: HTMLCanvasElement, rep = [1, 1], srgb = true) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

/** wood planks with grain + seams; returns [color, bump] */
export function planks(base: [number, number, number], n: number, vertical = false) {
  const S = 1024, seams: number[] = []; for (let i = 0; i <= n; i++) seams.push((i / n) * S);
  const col = cv(S, S, (g) => { for (let i = 0; i < n; i++) { const v = 0.82 + rnd() * 0.3, x0 = seams[i];
      g.fillStyle = `rgb(${base.map((c) => Math.min(255, c * v)).join(",")})`; vertical ? g.fillRect(x0, 0, S / n, S) : g.fillRect(0, x0, S, S / n);
      for (let k = 0; k < 60; k++) { g.strokeStyle = `rgba(40,20,8,${0.05 + rnd() * 0.08})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); const o = x0 + rnd() * (S / n);
        if (vertical) { g.moveTo(o, 0); g.bezierCurveTo(o + rnd() * 6 - 3, S * 0.3, o + rnd() * 6 - 3, S * 0.6, o, S); } else { g.moveTo(0, o); g.bezierCurveTo(S * 0.3, o + rnd() * 6 - 3, S * 0.6, o + rnd() * 6 - 3, S, o); } g.stroke(); } }
    g.fillStyle = "rgba(25,12,5,0.85)"; seams.forEach((x) => (vertical ? g.fillRect(x - 2, 0, 4, S) : g.fillRect(0, x - 2, S, 4)));
    if (!vertical) for (let i = 0; i < n; i++) { const off = rnd() * S; g.fillRect(off, seams[i], 4, S / n); } });
  const bump = cv(S, S, (g) => { g.fillStyle = "#888"; g.fillRect(0, 0, S, S); g.fillStyle = "#222"; seams.forEach((x) => (vertical ? g.fillRect(x - 3, 0, 6, S) : g.fillRect(0, x - 3, S, 6))); });
  return [col, bump] as const;
}
export function panels(base: string, dark: string) {
  const S = 512; const col = cv(S, S, (g) => { g.fillStyle = base; g.fillRect(0, 0, S, S); g.strokeStyle = dark; g.lineWidth = 14; g.strokeRect(60, 60, S - 120, S - 120);
    g.strokeStyle = "rgba(255,230,190,0.18)"; g.lineWidth = 4; g.strokeRect(70, 70, S - 140, S - 140); for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(30,15,5,${rnd() * 0.08})`; g.beginPath(); const y = rnd() * S; g.moveTo(0, y); g.lineTo(S, y + rnd() * 8); g.stroke(); } });
  const bump = cv(S, S, (g) => { g.fillStyle = "#999"; g.fillRect(0, 0, S, S); g.strokeStyle = "#333"; g.lineWidth = 18; g.strokeRect(60, 60, S - 120, S - 120); g.fillStyle = "#bbb"; g.fillRect(84, 84, S - 168, S - 168); });
  return [col, bump] as const;
}
export function tin() { const S = 512;
  const col = cv(S, S, (g) => { g.fillStyle = "#c9b98f"; g.fillRect(0, 0, S, S); g.strokeStyle = "#8f7f58"; g.lineWidth = 6; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 128 + 64, y = j * 128 + 64; g.strokeRect(x - 54, y - 54, 108, 108); g.beginPath(); g.arc(x, y, 26, 0, Math.PI * 2); g.stroke(); } });
  const bump = cv(S, S, (g) => { g.fillStyle = "#777"; g.fillRect(0, 0, S, S); g.fillStyle = "#bbb"; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 128 + 64, y = j * 128 + 64; g.fillRect(x - 50, y - 50, 100, 100); g.fillStyle = "#555"; g.beginPath(); g.arc(x, y, 26, 0, Math.PI * 2); g.fill(); g.fillStyle = "#bbb"; } });
  return [col, bump] as const; }
const wallpaper = () => cv(512, 512, (g) => { g.fillStyle = "#2F5A4A"; g.fillRect(0, 0, 512, 512); g.fillStyle = "rgba(255,240,200,0.06)"; for (let i = 0; i < 8; i++) g.fillRect(i * 64 + 28, 0, 8, 512);
  g.fillStyle = "rgba(230,200,120,0.12)"; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.beginPath(); g.arc(i * 64 + 32, j * 64 + 32 + (i % 2) * 32, 6, 0, Math.PI * 2); g.fill(); } });

export const textCanvas = (w: number, h: number, bg: string, draw: (g: CanvasRenderingContext2D) => void) => cv(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); draw(g); });
export type Signs = { banner?: { top?: string; big?: string; bottom?: string }; chalk?: string[]; ledger?: { rows?: [string, string][]; label?: string; big?: string } };
export const fit = (g: CanvasRenderingContext2D, text: string, font: (px: number) => string, px: number, maxW: number) => { let p = px; g.font = font(p); while (g.measureText(text).width > maxW && p > 10) { p -= 4; g.font = font(p); } return p; };
export const bannerC = (s: NonNullable<Signs["banner"]>) => textCanvas(1400, 420, "#F1E4C2", (g) => {
  g.strokeStyle = "#8a1d1d"; g.lineWidth = 26; g.strokeRect(13, 13, 1374, 394); g.textAlign = "center";
  g.fillStyle = "#8a1d1d"; fit(g, s.top ?? "", (p) => `${p}px ${BLOCK}`, 64, 1250); g.fillText(s.top ?? "", 700, 120);
  g.fillStyle = "#1f6b3a"; fit(g, s.big ?? "", (p) => `${p}px ${BLOCK}`, 150, 1300); g.fillText(s.big ?? "", 700, 290);
  g.fillStyle = "#3a2414"; fit(g, s.bottom ?? "", (p) => `${p}px ${BLOCK}`, 54, 1250); g.fillText(s.bottom ?? "", 700, 370); });
export const ledgerC = (s: NonNullable<Signs["ledger"]>) => textCanvas(1024, 660, "#F3E6C4", (g) => {
  g.fillStyle = "rgba(120,80,30,0.25)"; g.fillRect(500, 0, 24, 660); g.strokeStyle = "rgba(60,110,170,0.5)"; g.lineWidth = 3; for (let y = 80; y < 640; y += 52) { g.beginPath(); g.moveTo(20, y); g.lineTo(1004, y); g.stroke(); }
  g.fillStyle = "#2a2340"; (s.rows ?? []).slice(0, 9).forEach(([a, b], i) => { fit(g, a, (p) => `bold ${p}px ${HAND}`, 40, 270); g.fillText(a, 40, 120 + i * 52); g.font = `bold 40px ${HAND}`; g.fillText(b, 330, 120 + i * 52); });
  g.fillStyle = "#2a2340"; fit(g, s.label ?? "", (p) => `bold ${p}px ${HAND}`, 46, 430); g.fillText(s.label ?? "", 560, 200);
  g.fillStyle = "#c92a2a"; const px = fit(g, s.big ?? "", (p) => `bold ${p}px ${HAND}`, 130, 420); g.fillText(s.big ?? "", 570, 360);
  if (s.big) { g.strokeStyle = "#c92a2a"; g.lineWidth = 8; const w = g.measureText(s.big).width; g.beginPath(); g.ellipse(570 + w / 2, 360 - px * 0.35, w / 2 + 40, px * 0.7, -0.06, 0, Math.PI * 2); g.stroke(); } });
const CHALK_COLS = ["#F4F1E6", "#9be39b", "#ff8a80", "#ffe066", "#8fd3ff"];
export const screenC = (lines: string[]) => textCanvas(1600, 900, "#06121c", (g) => {
  const gr = g.createLinearGradient(0, 0, 1600, 900); gr.addColorStop(0, "#0b2236"); gr.addColorStop(1, "#050b12"); g.fillStyle = gr; g.fillRect(0, 0, 1600, 900);
  g.strokeStyle = "rgba(120,200,255,0.12)"; g.lineWidth = 2; for (let x = 0; x < 1600; x += 80) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 900); g.stroke(); } for (let y = 0; y < 900; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(1600, y); g.stroke(); }
  const L = lines.slice(0, 5), step = Math.min(200, 720 / Math.max(1, L.length));
  L.forEach((t, i) => { const last = i === L.length - 1 && L.length > 1; g.fillStyle = last ? "#ffd166" : i % 2 ? "#7fe7ff" : "#eaf6ff"; g.shadowColor = g.fillStyle; g.shadowBlur = 18;
    fit(g, t, (p) => `${p}px ${BLOCK}`, Math.min(120, step * 0.7), 1400); g.fillText(t, 100, 200 + i * step); });
  g.shadowBlur = 0; });
export const chalkC = (lines: string[]) => textCanvas(1200, 900, "#22302a", (g) => {
  g.strokeStyle = "#6b4a2a"; g.lineWidth = 50; g.strokeRect(0, 0, 1200, 900); g.fillStyle = "rgba(255,255,255,0.05)"; for (let i = 0; i < 30; i++) g.fillRect(rnd() * 1200, rnd() * 900, 200, 30);
  const L = lines.slice(0, 5), step = Math.min(190, 700 / Math.max(1, L.length));
  L.forEach((t, i) => { const last = i === L.length - 1 && L.length > 1; g.fillStyle = last ? "#ffe066" : CHALK_COLS[i % 3]; fit(g, t, (p) => `bold ${p}px ${HAND}`, Math.min(120, step * 0.75), 980); g.fillText(t, 110, 190 + i * step);
    if (last) { g.strokeStyle = "#F4F1E6"; g.lineWidth = 8; g.beginPath(); g.moveTo(110, 190 + (i - 0.62) * step); g.lineTo(1000, 190 + (i - 0.62) * step); g.stroke(); } }); });
const clockC = () => textCanvas(256, 256, "#F3E6C4", (g) => { g.strokeStyle = "#3a2414"; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 110, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.sin(a) * 90, 128 - Math.cos(a) * 90); g.lineTo(128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104); g.stroke(); }
  g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + 50, 128 + 20); g.moveTo(128, 128); g.lineTo(128 - 10, 128 - 80); g.stroke(); });
const doorSign = () => textCanvas(512, 160, "#2a1a10", (g) => { g.fillStyle = "#E2B23C"; g.font = `64px ${BLOCK}`; g.textAlign = "center"; g.fillText("EXIT", 256, 105); });

export const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.75, ...o });
export const glowTex = () => tex(cv(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,220,150,1)"); r.addColorStop(0.25, "rgba(255,190,100,0.5)"); r.addColorStop(1, "rgba(255,160,60,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }));
export const strip = () => tex(cv(4, 128, (g) => { const r = g.createLinearGradient(0, 0, 0, 128); r.addColorStop(0, "rgba(10,5,2,0.75)"); r.addColorStop(1, "rgba(10,5,2,0)"); g.fillStyle = r; g.fillRect(0, 0, 4, 128); }));

export const DESK = { x: 0.3, z: -1.3 }, CHALK = { x: 2.7, z: -2.4 }, BANNER = { x: -1.9, y: 2.25, z: -3.93 };
export class Room {
  root = new THREE.Group(); chalkMat: THREE.MeshStandardMaterial; bannerMat!: THREE.MeshStandardMaterial; ledgerMat!: THREE.MeshStandardMaterial; signKey = ""; bagOnDesk: THREE.Group; lamps: { glow: THREE.Sprite; base: number }[] = [];
  constructor(gl: THREE.WebGLRenderer, scene: THREE.Scene) {
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.92; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.2; pm.dispose();
    scene.background = new THREE.Color("#120c08");
    const A = (o: THREE.Object3D) => { o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; } }); this.root.add(o); return o; };
    const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.y = ry; return A(b); };
    // floor, walls, ceiling
    const [fc, fb] = planks([150, 92, 52], 8);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), std({ map: tex(fc, [3, 3]), bumpMap: tex(fb, [3, 3], false), bumpScale: 2, roughness: 0.6 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; this.root.add(floor);
    const [pc, pb] = panels("#5a3520", "#3a2010"), wp = tex(wallpaper(), [6, 2]);
    const wallUp = std({ map: wp, roughness: 0.9 }), wain = std({ map: tex(pc, [10, 1]), bumpMap: tex(pb, [10, 1], false), bumpScale: 3, roughness: 0.55 });
    const back = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.6), wallUp); back.position.set(0, 2.4, -4); this.root.add(back); back.receiveShadow = true;
    const bw = new THREE.Mesh(new THREE.PlaneGeometry(12, 1.1), wain); bw.position.set(0, 0.55, -3.99); bw.receiveShadow = true; this.root.add(bw);
    box(12, 0.08, 0.08, std({ color: "#2e1a0c" }), 0, 1.12, -3.96);
    for (const sx of [-1, 1]) { const w2 = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.6), wallUp.clone()); (w2.material as THREE.MeshStandardMaterial).map = tex(wallpaper(), [5, 2]); w2.position.set(sx * 5, 2.4, 0); w2.rotation.y = -sx * Math.PI / 2; w2.receiveShadow = true; this.root.add(w2);
      const w3 = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.1), wain.clone()); w3.position.set(sx * 4.99, 0.55, 0); w3.rotation.y = -sx * Math.PI / 2; w3.receiveShadow = true; this.root.add(w3); box(0.08, 0.08, 10, std({ color: "#2e1a0c" }), sx * 4.96, 1.12, 0); }
    const [tc, tb] = tin(); const ceil = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), std({ map: tex(tc, [8, 7]), bumpMap: tex(tb, [8, 7], false), bumpScale: 3, metalness: 0.4, roughness: 0.45 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = 3.7; this.root.add(ceil);
    // dark gradient strips where surfaces meet
    const sm = new THREE.MeshBasicMaterial({ map: strip(), transparent: true, depthWrite: false });
    const s1 = new THREE.Mesh(new THREE.PlaneGeometry(12, 0.5), sm); s1.rotation.x = -Math.PI / 2; s1.position.set(0, 0.005, -3.75); (s1.material as THREE.MeshBasicMaterial).map!.rotation = Math.PI; this.root.add(s1);
    for (const sx of [-1, 1]) { const s2 = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 10), new THREE.MeshBasicMaterial({ map: (() => { const t = strip(); t.center.set(0.5, 0.5); t.rotation = sx > 0 ? -Math.PI / 2 : Math.PI / 2; return t; })(), transparent: true, depthWrite: false })); s2.rotation.x = -Math.PI / 2; s2.position.set(sx * 4.75, 0.005, 0); this.root.add(s2); }
    const sUp = new THREE.Mesh(new THREE.PlaneGeometry(12, 0.6), new THREE.MeshBasicMaterial({ map: (() => { const t = strip(); t.rotation = 0; return t; })(), transparent: true, depthWrite: false })); sUp.position.set(0, 3.4, -3.98); this.root.add(sUp);

    // window (back right): glowing evening blue with mullions
    const winC = textCanvas(512, 640, "#5b7fc4", (g) => { const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, "#0b1230"); gr.addColorStop(0.7, "#1d2f5e"); gr.addColorStop(1, "#3a3550"); g.fillStyle = gr; g.fillRect(0, 0, 512, 640);
      g.fillStyle = "#1a1a2a"; for (let i = 0; i < 9; i++) g.fillRect(i * 60, 520 - rnd() * 140, 50, 200); g.fillStyle = "#ffd27a"; for (let i = 0; i < 20; i++) g.fillRect(rnd() * 500, 420 + rnd() * 150, 8, 10); });
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.75), new THREE.MeshBasicMaterial({ map: tex(winC) })); win.position.set(4.3 - 0.5, 2.15, -3.98); this.root.add(win);
    const mull = std({ color: "#3a2414" }); box(1.55, 0.08, 0.1, mull, 3.8, 3.05, -3.95); box(1.55, 0.08, 0.1, mull, 3.8, 1.25, -3.95); box(0.08, 1.85, 0.1, mull, 3.06, 2.15, -3.95); box(0.08, 1.85, 0.1, mull, 4.54, 2.15, -3.95); box(0.05, 1.8, 0.06, mull, 3.8, 2.15, -3.95); box(1.5, 0.05, 0.06, mull, 3.8, 2.15, -3.95);
    // banner on the back wall + sign: in-world exposition
    this.bannerMat = std({ map: tex(bannerC({ top: "FOLLOW THE", big: "LEDGER", bottom: "" })), roughness: 0.85 }); const ban = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.78), this.bannerMat); ban.position.set(BANNER.x, BANNER.y, BANNER.z); ban.receiveShadow = true; this.root.add(ban);
    for (const sx of [-1, 1]) box(0.04, 0.9, 0.04, std({ color: "#c9a23c", metalness: 0.7, roughness: 0.3 }), BANNER.x + sx * 1.32, BANNER.y, -3.92);
    const clk = new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), std({ map: tex(clockC()) })); clk.position.set(0.9, 2.75, -3.97); this.root.add(clk);
    // exit door on the left wall
    const door = box(0.08, 2.2, 1.1, std({ map: tex(planks([110, 66, 36], 4, true)[0]) }), -4.95, 1.1, 1.6); void door;
    const ds = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.22), std({ map: tex(doorSign()), emissive: new THREE.Color("#3a2a10"), emissiveIntensity: 0.4 })); ds.position.set(-4.9, 2.42, 1.6); ds.rotation.y = Math.PI / 2; this.root.add(ds);
    box(0.06, 0.06, 0.06, std({ color: "#c9a23c", metalness: 0.8, roughness: 0.3 }), -4.9, 1.05, 1.2);
    // desk with ledger, ink pot, stacks of paper
    const dWood = std({ map: tex(planks([120, 70, 38], 5)[0]), roughness: 0.5 });
    box(2.2, 0.08, 1.0, dWood, DESK.x, 0.82, DESK.z); box(0.5, 0.78, 0.9, dWood, DESK.x - 0.8, 0.39, DESK.z); box(0.5, 0.78, 0.9, dWood, DESK.x + 0.8, 0.39, DESK.z); box(1.1, 0.4, 0.04, dWood, DESK.x, 0.6, DESK.z - 0.45);
    for (const sx of [-1, 1]) for (const y of [0.25, 0.55]) box(0.12, 0.03, 0.03, std({ color: "#c9a23c", metalness: 0.8, roughness: 0.3 }), DESK.x + sx * 0.8, y, DESK.z + 0.46);
    const lg = new THREE.Group(); lg.position.set(DESK.x + 0.05, 0.87, DESK.z + 0.1); lg.rotation.y = 0.06;
    lg.add(new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.03, 0.56), std({ color: "#6a1e1e" })));
    this.ledgerMat = std({ map: tex(ledgerC({})), roughness: 0.9 }); const pages = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.03, 0.52), this.ledgerMat); pages.position.y = 0.025; lg.add(pages); A(lg);
    const ink = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.09, 16), new THREE.MeshPhysicalMaterial({ color: "#1a2a4a", roughness: 0.1, transmission: 0.3, thickness: 0.05 })); ink.position.set(DESK.x - 0.7, 0.9, DESK.z - 0.2); A(ink);
    for (let i = 0; i < 6; i++) box(0.3, 0.02, 0.22, std({ color: i % 2 ? "#efe6cf" : "#e6dcc0" }), DESK.x + 0.75, 0.87 + i * 0.02, DESK.z - 0.15, rnd() * 0.3);
    // money bag that lands on the desk at the slam
    this.bagOnDesk = new THREE.Group(); const sack = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 14), std({ color: "#7A5A34", roughness: 1, metalness: 0 })); sack.scale.set(1.15, 0.95, 1); sack.position.y = 0.11; this.bagOnDesk.add(sack);
    const tie = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.12, 8), std({ color: "#5a4024", roughness: 1 })); tie.position.y = 0.24; tie.scale.setScalar(0.7); this.bagOnDesk.add(tie);
    this.bagOnDesk.position.set(DESK.x - 0.55, 0.86, DESK.z + 0.25); this.bagOnDesk.visible = false; A(this.bagOnDesk);
    // chalkboard on an easel
    this.chalkMat = std({ map: tex(chalkC([])), roughness: 0.95 });
    const cb = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.05), this.chalkMat); cb.position.set(CHALK.x, 1.45, CHALK.z); cb.rotation.y = -0.45; cb.rotation.x = -0.06; this.root.add(cb); cb.castShadow = true;
    const easel = std({ color: "#5a3a1e" }); for (const sx of [-1, 1]) { const leg = box(0.05, 2.0, 0.05, easel, CHALK.x + Math.cos(0.45) * sx * 0.6, 1.0, CHALK.z + Math.sin(0.45) * sx * 0.6 - 0.1); leg.rotation.z = sx * 0.06; }
    box(1.5, 0.05, 0.1, easel, CHALK.x, 0.9, CHALK.z + 0.1, -0.45);
    // safe, barrels, filing cabinet, coat rack, plant
    const steel = std({ color: "#3e4a52", metalness: 0.55, roughness: 0.35 }); box(0.9, 1.1, 0.8, steel, -3.9, 0.55, -3.3);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 24), std({ color: "#c9a23c", metalness: 0.9, roughness: 0.25 })); dial.rotation.x = Math.PI / 2; dial.position.set(-3.9, 0.7, -2.88); A(dial);
    const staves = std({ map: tex(planks([160, 98, 50], 10, true)[0], [2, 1]), roughness: 0.6 }), hoop = std({ color: "#33302c", metalness: 0.6, roughness: 0.4 });
    const barrel = (x: number, y: number, z: number, lying = false) => { const g = new THREE.Group(); const pts: THREE.Vector2[] = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(0.28 + 0.05 * Math.sin(Math.PI * t), t * 0.9 - 0.45)); }
      g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 24), staves)); for (const h of [-0.33, -0.14, 0.14, 0.33]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.3 + 0.03 * Math.cos(h * 3.4), 0.015, 6, 28), hoop); r.rotation.x = Math.PI / 2; r.position.y = h; g.add(r); }
      for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CircleGeometry(0.28, 24), std({ color: "#a8743e" })); c.rotation.x = -s * Math.PI / 2; c.position.y = s * 0.45; g.add(c); }
      if (lying) g.rotation.z = Math.PI / 2; g.position.set(x, y, z); A(g); };
    barrel(4.2, 0.45, -3.3); barrel(4.2, 0.45, -2.62); barrel(4.25, 1.2, -2.96, true); barrel(-4.3, 0.45, -1.9);
    const fcab = std({ color: "#5d6b5a", metalness: 0.3, roughness: 0.5 }); box(0.6, 1.4, 0.6, fcab, -2.9, 0.7, -3.6); for (const y of [0.3, 0.7, 1.1]) box(0.18, 0.04, 0.04, std({ color: "#c9a23c", metalness: 0.8 }), -2.9, y, -3.28);
    const rack = std({ color: "#3a2414" }); box(0.05, 1.9, 0.05, rack, -4.4, 0.95, 0.4); box(0.5, 0.04, 0.5, rack, -4.4, 0.02, 0.4); const coat = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.6, 4, 10), std({ color: "#6a2f2a" })); coat.position.set(-4.3, 1.4, 0.4); A(coat);
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 16), std({ color: "#222" })); hat.position.set(-4.4, 1.95, 0.4); A(hat);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.35, 16), std({ color: "#8a4a2a" })); pot.position.set(2.0, 0.18, -3.6); A(pot); const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), std({ color: "#2f6a35", flatShading: true })); leaves.position.set(2.0, 0.75, -3.6); A(leaves);
    // hanging lamps: cord, green shade, glowing bulb, spot (shadow) + point fill + additive glow sprite
    const gT = glowTex();
    const lamp = (x: number, z: number, h: number, power: number) => {
      box(0.012, 3.7 - h, 0.012, std({ color: "#111" }), x, (3.7 + h) / 2, z);
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 24, 1, true), std({ color: "#2e7a4a", side: THREE.DoubleSide, roughness: 0.4 })); shade.position.set(x, h, z); A(shade);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3, 1.6) })); bulb.position.set(x, h - 0.1, z); this.root.add(bulb);
      const sp = new THREE.SpotLight("#ffcf8a", power * 14, 9, 0.95, 0.6, 1.4); sp.position.set(x, h - 0.08, z); sp.target.position.set(x, 0, z + 0.2); sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -0.0006; sp.shadow.radius = 4; this.root.add(sp, sp.target);
      const pt = new THREE.PointLight("#ffb866", power * 2.2, 7, 1.5); pt.position.set(x, h + 0.2, z); this.root.add(pt);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: gT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.85 })); glow.scale.setScalar(0.9); glow.position.set(x, h - 0.12, z); this.root.add(glow); this.lamps.push({ glow, base: 0.85 });
    };
    lamp(DESK.x, DESK.z + 0.1, 2.1, 1.0); lamp(-1.9, -2.6, 2.55, 0.9); lamp(2.8, -1.4, 2.6, 0.75);
    const amb = new THREE.HemisphereLight("#6a7cb8", "#2a1a10", 0.22); this.root.add(amb); // cold ambient
    const winFill = new THREE.PointLight("#6f8dd0", 1.1, 6, 1.5); winFill.position.set(3.8, 2.1, -3.3); this.root.add(winFill);
  }
  /** in-world signs carry the numbers: repaint only when the scene's signs change */
  setSigns(s: Signs) { const k = JSON.stringify(s); if (k === this.signKey) return; this.signKey = k;
    const swap = (m: THREE.MeshStandardMaterial, c: HTMLCanvasElement) => { m.map?.dispose(); m.map = tex(c); m.needsUpdate = true; };
    swap(this.bannerMat, bannerC(s.banner ?? { top: "FOLLOW THE", big: "LEDGER", bottom: "" })); swap(this.chalkMat, chalkC(s.chalk ?? [])); swap(this.ledgerMat, ledgerC(s.ledger ?? {})); }
  flicker(f: number) { this.lamps.forEach((l, i) => (l.glow.material.opacity = l.base * (0.94 + 0.06 * Math.sin(f * 0.7 + i * 2)))); }
}
