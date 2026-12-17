// SETS: every location the film can cut to. One shared design language (real 3D materials from procedural textures,
// practical lights, dark gradient strips), each with its own palette, marks, camera set-ups and in-world sign surfaces.
// All sets use the same mark names so a script can place actors anywhere:
// center, left, right, front, back, desk_front, desk_back, board, banner, door, safe, window.
import * as THREE from "three";
import { Room, DESK, CHALK, BANNER, type Signs, textCanvas, bannerC, ledgerC, chalkC, screenC, std, tex, planks, glowTex, strip, rnd, BLOCK } from "./set";

export type V3 = [number, number, number];
export type CamDef = { a: V3; b: V3; look: V3; fov: number };
export type SetDef = {
  name: string; root: THREE.Group; bg: string;
  marks: Record<string, [number, number]>;
  cams: { wides: [V3, V3, V3, V3][]; desk: CamDef; board: CamDef; banner: CamDef };
  setSigns: (s: Signs) => void; flicker: (f: number) => void;
};

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const lin = (c: HTMLCanvasElement) => { const t = tex(c); return t; };

/** shared building blocks for the newer sets */
class Kit {
  root = new THREE.Group(); glows: { s: THREE.Sprite; base: number }[] = []; signKey = "";
  bannerMat?: THREE.MeshStandardMaterial | THREE.MeshBasicMaterial; boardMat?: THREE.MeshBasicMaterial | THREE.MeshStandardMaterial; paperMat?: THREE.MeshStandardMaterial; boardKind: "screen" | "chalk" = "screen";
  gT = glowTex();
  add<T extends THREE.Object3D>(o: T, cast = true) { o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = cast; m.receiveShadow = true; } }); this.root.add(o); return o; }
  box(w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0, cast = true) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.y = ry; return this.add(b, cast); }
  cyl(r: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 20) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); c.position.set(x, y, z); return this.add(c); }
  plane(w: number, h: number, m: THREE.Material, x: number, y: number, z: number, ry = 0, rx = 0) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.set(rx, ry, 0); p.receiveShadow = true; this.root.add(p); return p; }
  floor(w: number, d: number, m: THREE.Material) { const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; this.root.add(f); return f; }
  glow(x: number, y: number, z: number, s: number, op = 0.8) { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.gT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: op })); g.scale.setScalar(s); g.position.set(x, y, z); this.root.add(g); this.glows.push({ s: g, base: op }); return g; }
  /** a practical light: visible fixture + spot (optional shadow) + soft point fill + glow */
  lamp(x: number, y: number, z: number, color: string, power: number, shadow: boolean, fixture: "pendant" | "panel" | "none" = "pendant") {
    if (fixture === "pendant") { this.box(0.012, 3.0, 0.012, std({ color: "#111" }), x, y + 1.55, z); const sh = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.24, 24, 1, true), std({ color: "#222", side: THREE.DoubleSide, metalness: 0.5, roughness: 0.4 })); sh.position.set(x, y + 0.1, z); this.add(sh); }
    if (fixture === "panel") this.box(1.2, 0.04, 0.3, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.2) }), x, y + 0.05, z, 0, false);
    if (fixture === "pendant") { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(3) })); b.position.set(x, y, z); this.root.add(b); this.glow(x, y - 0.02, z, 0.9); }
    const sp = new THREE.SpotLight(color, power * 14, 12, 1.0, 0.6, 1.3); sp.position.set(x, y, z); sp.target.position.set(x, 0, z + 0.2);
    if (shadow) { sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -0.0006; sp.shadow.radius = 4; }
    this.root.add(sp, sp.target); const pt = new THREE.PointLight(color, power * 2, 9, 1.5); pt.position.set(x, y + 0.25, z); this.root.add(pt);
  }
  signs(banner: THREE.Mesh | null, board: THREE.Mesh | null, paper: THREE.Mesh | null, boardKind: "screen" | "chalk") {
    this.boardKind = boardKind;
    if (banner) { this.bannerMat = std({ map: tex(bannerC({ top: "FOLLOW THE", big: "LEDGER" })), roughness: 0.8 }); banner.material = this.bannerMat; }
    if (board) { this.boardMat = boardKind === "screen" ? new THREE.MeshBasicMaterial({ map: tex(screenC([])), toneMapped: false }) : std({ map: tex(chalkC([])), roughness: 0.95 }); board.material = this.boardMat; }
    if (paper) { this.paperMat = std({ map: tex(ledgerC({})), roughness: 0.9 }); paper.material = this.paperMat; }
  }
  setSigns(s: Signs) {
    const k = JSON.stringify(s); if (k === this.signKey) return; this.signKey = k;
    const swap = (m: THREE.MeshStandardMaterial | THREE.MeshBasicMaterial | undefined, c: HTMLCanvasElement) => { if (!m) return; m.map?.dispose(); m.map = tex(c); m.needsUpdate = true; };
    swap(this.bannerMat, bannerC(s.banner ?? { top: "FOLLOW THE", big: "LEDGER" }));
    swap(this.boardMat, this.boardKind === "screen" ? screenC(s.chalk ?? []) : chalkC(s.chalk ?? []));
    swap(this.paperMat, ledgerC(s.ledger ?? {}));
  }
  flicker(f: number) { this.glows.forEach((g, i) => (g.s.material.opacity = g.base * (0.93 + 0.07 * Math.sin(f * 0.6 + i * 1.7)))); }
  stripAt(x: number, z: number, w: number, ry: number) { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.5), new THREE.MeshBasicMaterial({ map: strip(), transparent: true, depthWrite: false })); s.rotation.set(-Math.PI / 2, 0, ry); s.position.set(x, 0.004, z); this.root.add(s); }
}

// ---------- textures for the new sets ----------
const tiles = (c1: string, c2: string, n = 8, gap = "#3a3f45") => textCanvas(1024, 1024, c1, (g) => { const s = 1024 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? c1 : c2; g.fillRect(i * s, j * s, s, s); } g.strokeStyle = gap; g.lineWidth = 6; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 1024); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(1024, i * s); g.stroke(); } });
const concrete = (base: string) => textCanvas(1024, 1024, base, (g) => { for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? "255,255,255" : "0,0,0"},${rnd() * 0.05})`; g.fillRect(rnd() * 1024, rnd() * 1024, 2 + rnd() * 30, 2 + rnd() * 30); } g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 4; for (let x = 0; x <= 1024; x += 256) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke(); } });
const rackFace = () => textCanvas(256, 1024, "#14171c", (g) => { for (let u = 0; u < 22; u++) { const y = 20 + u * 45; g.fillStyle = "#1f242b"; g.fillRect(12, y, 232, 38); g.fillStyle = "#0a0c0f"; for (let k = 0; k < 10; k++) g.fillRect(24 + k * 20, y + 8, 12, 22);
  for (let k = 0; k < 3; k++) { g.fillStyle = ["#34e07a", "#3aa0ff", "#ffb020"][Math.floor(rnd() * 3)]; g.fillRect(200 + k * 12, y + 14, 6, 6); } } });
const skyline = () => textCanvas(2048, 768, "#0a1022", (g) => { const gr = g.createLinearGradient(0, 0, 0, 768); gr.addColorStop(0, "#050914"); gr.addColorStop(0.75, "#1a2650"); gr.addColorStop(1, "#3b2c4a"); g.fillStyle = gr; g.fillRect(0, 0, 2048, 768);
  for (let i = 0; i < 40; i++) { const w = 40 + rnd() * 90, h = 160 + rnd() * 460, x = rnd() * 2048; g.fillStyle = `rgb(${10 + rnd() * 15},${14 + rnd() * 15},${28 + rnd() * 20})`; g.fillRect(x, 768 - h, w, h); g.fillStyle = "rgba(255,210,120,0.75)"; for (let k = 0; k < h / 14; k++) if (rnd() > 0.55) g.fillRect(x + 6 + rnd() * (w - 12), 768 - h + 10 + k * 14, 4, 6); } });
const monitorC = () => textCanvas(256, 160, "#0b1a2a", (g) => { g.fillStyle = "#123552"; g.fillRect(8, 8, 240, 144); g.fillStyle = "#7fe7ff"; for (let i = 0; i < 7; i++) g.fillRect(20, 22 + i * 17, 60 + rnd() * 150, 6); });
const crateC = (label: string) => textCanvas(512, 512, "#b98b52", (g) => { g.strokeStyle = "#7a5530"; g.lineWidth = 18; g.strokeRect(9, 9, 494, 494); g.beginPath(); g.moveTo(9, 9); g.lineTo(503, 503); g.stroke(); g.fillStyle = "#1d1d1d"; g.font = `90px ${BLOCK}`; g.textAlign = "center"; g.fillText(label, 256, 280); });

// ---------- 1. DATA CENTER: long cold hall, rows of racks, cable trays, blue light ----------
function dataCenter(): SetDef {
  const K = new Kit();
  K.floor(20, 16, std({ map: (() => { const t = tex(tiles("#9aa3ad", "#8c959f", 10)); t.repeat.set(3, 2.4); return t; })(), roughness: 0.5, metalness: 0.1 }));
  const wall = std({ map: tex(concrete("#2b3138")), roughness: 0.9 });
  K.plane(20, 6, wall, 0, 3, -7); K.plane(16, 6, wall, -8, 3, 0, Math.PI / 2); K.plane(16, 6, wall, 8, 3, 0, -Math.PI / 2);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(20, 16), std({ color: "#15181c" })); ceil.rotation.x = Math.PI / 2; ceil.position.y = 5.2; K.root.add(ceil);
  const rackMat = std({ map: tex(rackFace()), emissive: new THREE.Color("#ffffff"), emissiveMap: tex(rackFace()), emissiveIntensity: 0.35, roughness: 0.5, metalness: 0.4 }), side = std({ color: "#1a1d22", metalness: 0.5, roughness: 0.45 });
  for (const row of [-4.6, -2.2, 2.6, 5.0]) for (let i = 0; i < 9; i++) { const z = -6 + i * 0.72; const r = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.3, 0.62), [side, side, side, side, rackMat, rackMat]); r.rotation.y = row < 0 ? Math.PI / 2 : -Math.PI / 2; r.position.set(row, 1.15, z); K.add(r); }
  const tray = std({ color: "#e0b020", metalness: 0.6, roughness: 0.4 });
  for (const x of [-4.6, -2.2, 2.6, 5.0]) K.box(0.5, 0.08, 7, tray, x, 2.9, -2.8);
  const pipe = std({ color: "#3a7bd5", metalness: 0.6, roughness: 0.35 }); for (const x of [-3.4, 3.8]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 9, 16), pipe); p.rotation.x = Math.PI / 2; p.position.set(x, 3.4, -2.6); K.add(p); }
  // cold blue panels + a few warm work lights
  for (const z of [-5, -2.5, 0, 2.5]) for (const x of [-3.4, 3.8]) K.box(1.4, 0.05, 0.25, new THREE.MeshBasicMaterial({ color: new THREE.Color("#bfe0ff").multiplyScalar(1.8) }), x, 4.0, z, 0, false);
  K.lamp(-0.3, 3.9, -1.5, "#b8dcff", 1.3, true, "none"); K.lamp(0.4, 3.9, 1.8, "#b8dcff", 0.9, false, "none");
  const pf = new THREE.PointLight("#3aa0ff", 3, 10, 1.6); pf.position.set(0, 1.2, -4); K.root.add(pf);
  K.root.add(new THREE.HemisphereLight("#7aa6e0", "#20242a", 0.35));
  // end-wall sign, a big status screen, a work cart with a printout
  const ban = K.plane(3.2, 0.96, std({}), 0.2, 3.6, -6.95);
  const scr = K.plane(2.6, 1.46, std({}), 0.2, 1.9, -6.9); K.box(2.75, 1.6, 0.06, std({ color: "#0c0d10" }), 0.2, 1.9, -6.95);
  K.box(0.9, 0.06, 0.55, std({ color: "#5c6670", metalness: 0.5 }), 0.4, 0.85, -0.4); for (const sx of [-1, 1]) for (const sz of [-1, 1]) K.box(0.03, 0.85, 0.03, std({ color: "#333" }), 0.4 + sx * 0.4, 0.43, -0.4 + sz * 0.24);
  const pap = K.plane(0.78, 0.5, std({}), 0.4, 0.89, -0.4, 0, -Math.PI / 2);
  K.signs(ban, scr, pap, "screen");
  K.stripAt(0, -6.75, 20, 0);
  return { name: "datacenter", root: K.root, bg: "#07090c", setSigns: (s) => K.setSigns(s), flicker: (f) => K.flicker(f),
    marks: { center: [0.2, 0.6], left: [-1.0, -1.2], right: [1.4, -1.0], front: [0.2, 2.0], back: [0.2, -4.6], desk_front: [-0.4, 0.4], desk_back: [0.9, -1.1], board: [1.8, -5.6], banner: [-1.2, -5.4], door: [0.2, 6.5], safe: [-1.0, -3.4], window: [1.4, -3.2] },
    cams: { wides: [[V3(0.2, 1.5, 6.2), V3(0.2, 1.45, 4.2), V3(0.2, 1.4, -6), V3(0.2, 1.5, -6)], [V3(-1.2, 2.4, 3.5), V3(-0.6, 2.1, 2.4), V3(1.0, 0.9, -4), V3(0.8, 1.0, -4.5)], [V3(1.6, 0.9, 3), V3(1.2, 1.0, 2.0), V3(-0.8, 1.6, -5), V3(-0.5, 1.7, -5.5)]],
      desk: { a: V3(0.35, 1.55, 0.35), b: V3(0.4, 1.4, 0.2), look: V3(0.4, 0.88, -0.4), fov: 46 }, board: { a: V3(0.0, 1.7, -3.2), b: V3(0.15, 1.8, -4.0), look: V3(0.2, 1.9, -6.9), fov: 48 }, banner: { a: V3(0.6, 1.8, -2.5), b: V3(0.3, 2.1, -3.5), look: V3(0.2, 3.5, -7), fov: 50 } } };
}
const V3 = (x: number, y: number, z: number): V3 => [x, y, z];

// ---------- 2. CHIP FAB: cleanroom, yellow lithography light, big tools, overhead rail ----------
function fab(): SetDef {
  const K = new Kit();
  K.floor(18, 14, std({ map: (() => { const t = tex(tiles("#e9e9e4", "#dcdcd5", 12, "#b9b9b0")); t.repeat.set(2, 1.6); return t; })(), roughness: 0.35 }));
  const wall = std({ color: "#ecebe4", roughness: 0.6 }); K.plane(18, 5, wall, 0, 2.5, -6); K.plane(14, 5, wall, -7, 2.5, 0, Math.PI / 2); K.plane(14, 5, wall, 7, 2.5, 0, -Math.PI / 2);
  const grid = std({ map: (() => { const t = tex(tiles("#f2f2ea", "#e6e6dc", 6, "#9a9a90")); t.repeat.set(3, 2); return t; })(), emissive: new THREE.Color("#fff3b0"), emissiveIntensity: 0.25 });
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), grid); ceil.rotation.x = Math.PI / 2; ceil.position.y = 4.4; K.root.add(ceil);
  const tool = std({ color: "#d9dde2", metalness: 0.3, roughness: 0.35 }), dark = std({ color: "#2b3138", metalness: 0.4 }), glass = new THREE.MeshPhysicalMaterial({ color: "#9fd0ff", roughness: 0.05, transmission: 0.5, thickness: 0.05, transparent: true, opacity: 0.6 });
  for (const [x, z, w] of [[-4.2, -3.6, 2.4], [-1.2, -4.2, 2.0], [3.6, -3.4, 2.6], [4.6, 0.4, 1.8], [-4.6, 0.6, 1.8]] as [number, number, number][]) {
    K.box(w, 2.2, 1.6, tool, x, 1.1, z); K.box(w * 0.9, 0.5, 0.05, dark, x, 1.5, z + 0.81); K.box(w * 0.5, 0.35, 0.03, glass, x - w * 0.15, 1.1, z + 0.83, 0, false);
    K.box(0.3, 0.18, 0.02, new THREE.MeshBasicMaterial({ color: "#34e07a" }), x + w * 0.3, 1.85, z + 0.82, 0, false); }
  const rail = std({ color: "#b8bcc2", metalness: 0.7, roughness: 0.3 }); K.box(14, 0.1, 0.25, rail, 0, 3.8, -1.8); K.box(0.25, 0.1, 9, rail, 0.5, 3.8, -1.5);
  const pod = std({ color: "#e8e8e8", roughness: 0.3 }); for (const x of [-3, 1.5]) { K.box(0.45, 0.4, 0.4, pod, x, 3.5, -1.8); K.box(0.05, 0.3, 0.05, rail, x, 3.72, -1.8); }
  // lithography bays glow yellow; general light is warm-white
  K.lamp(-2.5, 4.2, -1.5, "#ffe08a", 1.2, true, "none"); K.lamp(2.5, 4.2, 0.5, "#fff4d0", 0.9, false, "none");
  const y1 = new THREE.PointLight("#ffcc33", 2.5, 8, 1.6); y1.position.set(-1.2, 2.5, -3.2); K.root.add(y1);
  K.root.add(new THREE.HemisphereLight("#fff6d8", "#b8b49a", 0.55));
  const ban = K.plane(3.0, 0.9, std({}), 0.3, 3.4, -5.95);
  const scr = K.plane(2.2, 1.24, std({}), 2.4, 2.0, -5.9); K.box(2.35, 1.38, 0.06, dark, 2.4, 2.0, -5.95);
  K.box(1.0, 0.06, 0.6, std({ color: "#c8ccd2", metalness: 0.4 }), 0.3, 0.9, 0.2); K.box(0.9, 0.84, 0.5, std({ color: "#b0b5bb", metalness: 0.4 }), 0.3, 0.44, 0.2);
  const pap = K.plane(0.8, 0.5, std({}), 0.3, 0.94, 0.2, 0, -Math.PI / 2);
  const wafer = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.01, 40), std({ color: "#8a7cff", metalness: 0.9, roughness: 0.15 })); wafer.position.set(-0.05, 0.94, 0.05); K.add(wafer);
  K.signs(ban, scr, pap, "screen"); K.stripAt(0, -5.75, 18, 0);
  return { name: "fab", root: K.root, bg: "#e8e4c8", setSigns: (s) => K.setSigns(s), flicker: (f) => K.flicker(f),
    marks: { center: [0.3, 1.4], left: [-1.6, 0.6], right: [2.0, 1.0], front: [0.3, 2.6], back: [0.3, -2.4], desk_front: [-0.5, 1.0], desk_back: [0.8, -0.4], board: [3.8, -4.6], banner: [-1.0, -4.8], door: [0.3, 6.0], safe: [-3.0, -1.6], window: [2.8, -1.8] },
    cams: { wides: [[V3(0.5, 1.6, 6.0), V3(0.4, 1.5, 4.4), V3(0, 1.4, -4), V3(0.2, 1.5, -4.5)], [V3(-3.0, 2.6, 4.2), V3(-2.4, 2.3, 3.2), V3(1.0, 1.1, -2), V3(1.2, 1.2, -2.6)], [V3(3.4, 1.2, 4.0), V3(2.8, 1.3, 3.0), V3(-1.5, 1.6, -3), V3(-1.2, 1.6, -3.6)]],
      desk: { a: V3(0.3, 1.55, 1.0), b: V3(0.35, 1.45, 0.85), look: V3(0.3, 0.93, 0.2), fov: 46 }, board: { a: V3(1.6, 1.7, -2.6), b: V3(2.0, 1.8, -3.4), look: V3(2.4, 2.0, -5.9), fov: 48 }, banner: { a: V3(0.5, 1.8, -1.5), b: V3(0.4, 2.1, -2.6), look: V3(0.3, 3.3, -6), fov: 50 } } };
}

// ---------- 3. BOARDROOM: long table, night skyline windows, big TV ----------
function boardroom(): SetDef {
  const K = new Kit();
  K.floor(14, 12, std({ map: (() => { const t = tex(planks([70, 46, 34], 10)[0]); t.repeat.set(2, 2); return t; })(), roughness: 0.4 }));
  const wall = std({ color: "#2a2d33", roughness: 0.8 }); K.plane(14, 4, wall, 0, 2, -5); K.plane(12, 4, wall, 7, 2, 0, -Math.PI / 2);
  const sky = K.plane(12, 4.5, new THREE.MeshBasicMaterial({ map: tex(skyline()), toneMapped: false }), -6.95, 2.1, 0, Math.PI / 2);
  for (let z = -5; z <= 5; z += 1.5) K.box(0.08, 4, 0.08, std({ color: "#111", metalness: 0.6 }), -6.9, 2, z);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), std({ color: "#1a1b1f" })); ceil.rotation.x = Math.PI / 2; ceil.position.y = 3.6; K.root.add(ceil);
  const top = std({ color: "#1c1c1e", metalness: 0.2, roughness: 0.15 });
  K.box(1.6, 0.07, 5.2, top, -0.6, 0.78, -0.6); K.box(0.5, 0.74, 3.8, std({ color: "#111" }), -0.6, 0.37, -0.6);
  const chair = std({ color: "#3a2a22", roughness: 0.6 });
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const z = -2.6 + i * 1.0; K.box(0.5, 0.08, 0.5, chair, -0.6 + s * 1.15, 0.48, z); K.box(0.5, 0.7, 0.08, chair, -0.6 + s * 1.4, 0.85, z, Math.PI / 2); }
  K.lamp(-0.6, 2.9, -1.8, "#ffd9a0", 1.0, true, "pendant"); K.lamp(-0.6, 2.9, 0.6, "#ffd9a0", 0.9, false, "pendant");
  const moon = new THREE.DirectionalLight("#7f9de0", 0.6); moon.position.set(-8, 4, 2); K.root.add(moon); K.root.add(new THREE.HemisphereLight("#5a6a9a", "#201812", 0.3));
  const ban = K.plane(2.4, 0.72, std({}), -0.6, 2.85, -4.95);
  const scr = K.plane(2.8, 1.58, std({}), -0.6, 1.75, -4.92); K.box(2.95, 1.72, 0.06, std({ color: "#050505" }), -0.6, 1.75, -4.96);
  const pap = K.plane(0.62, 0.42, std({}), -0.6, 0.82, 0.9, 0.08, -Math.PI / 2);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.12, 14), new THREE.MeshPhysicalMaterial({ color: "#d8a05a", roughness: 0.1, transmission: 0.4, thickness: 0.05 })); glass.position.set(-0.2, 0.88, 0.6); K.add(glass);
  K.signs(ban, scr, pap, "screen"); K.stripAt(0, -4.75, 14, 0);
  return { name: "boardroom", root: K.root, bg: "#06080e", setSigns: (s) => K.setSigns(s), flicker: (f) => K.flicker(f),
    marks: { center: [1.7, 1.2], left: [-3.4, 1.6], right: [1.8, -1.4], front: [0.9, 2.8], back: [0.9, -3.4], desk_front: [0.5, 1.2], desk_back: [-0.6, 3.2], board: [1.4, -3.9], banner: [-2.2, -3.8], door: [5.6, 3.0], safe: [3.0, -3.6], window: [-5.6, 1.2] },
    cams: { wides: [[V3(2.8, 1.6, 4.4), V3(2.2, 1.5, 3.4), V3(-1.5, 1.4, -2), V3(-1.2, 1.4, -2.5)], [V3(-0.6, 2.4, 4.8), V3(-0.6, 2.1, 3.6), V3(-0.6, 1.0, -3), V3(-0.6, 1.1, -3.5)], [V3(3.2, 1.2, -2.5), V3(2.6, 1.3, -1.8), V3(-5, 1.8, 1), V3(-5, 1.9, 0.5)]],
      desk: { a: V3(-0.2, 1.45, 1.6), b: V3(-0.35, 1.35, 1.45), look: V3(-0.6, 0.82, 0.9), fov: 46 }, board: { a: V3(-0.2, 1.6, -1.2), b: V3(-0.4, 1.7, -2.0), look: V3(-0.6, 1.75, -4.9), fov: 48 }, banner: { a: V3(0.2, 1.6, -1.0), b: V3(-0.2, 1.9, -2.0), look: V3(-0.6, 2.8, -5), fov: 50 } } };
}

// ---------- 4. WAREHOUSE / SITE: steel hall, roller doors, GPU crates, power cables, turbines ----------
function warehouse(): SetDef {
  const K = new Kit();
  K.floor(24, 18, std({ map: (() => { const t = tex(concrete("#7c7f82")); t.repeat.set(3, 2.2); return t; })(), roughness: 0.85 }));
  const wall = std({ map: (() => { const t = tex(planks([120, 128, 136], 14, true)[0]); t.repeat.set(3, 1); return t; })(), metalness: 0.4, roughness: 0.6 });
  K.plane(24, 8, wall, 0, 4, -8); K.plane(18, 8, wall, -12, 4, 0, Math.PI / 2); K.plane(18, 8, wall, 12, 4, 0, -Math.PI / 2);
  const steel = std({ color: "#5a6068", metalness: 0.6, roughness: 0.4 });
  for (let x = -10; x <= 10; x += 4) { K.box(0.3, 8, 0.3, steel, x, 4, -7.8); const b = K.box(0.25, 0.4, 16, steel, x, 7.6, 0); void b; }
  for (const x of [-6, 6]) { K.box(3.6, 4.2, 0.1, std({ map: (() => { const t = tex(planks([150, 150, 150], 30)[0]); return t; })(), metalness: 0.5 }), x, 2.1, -7.9); }
  const crate = std({ map: tex(crateC("GPU")), roughness: 0.8 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < (i + j) % 3 + 1; k++) K.box(0.9, 0.9, 0.9, crate, -6.5 + i * 1.0, 0.45 + k * 0.9, -4.5 + j * 1.0, rnd() * 0.2);
  const turb = std({ color: "#c9ccd0", metalness: 0.5, roughness: 0.35 });
  for (const x of [4.5, 7.5]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 4, 24), turb); t.rotation.z = Math.PI / 2; t.position.set(x, 1.2, -5.5); K.add(t); K.box(4.4, 0.3, 2, std({ color: "#3a3f45" }), x, 0.15, -5.5); K.box(0.4, 3, 0.4, steel, x + 1.6, 2.6, -5.5); }
  const cable = std({ color: "#111", roughness: 0.7 }); for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 9, 10), cable); c.rotation.x = Math.PI / 2; c.position.set(1.8 + i * 0.25, 0.07, -2); K.add(c); }
  for (const x of [-6, 0, 6]) K.lamp(x, 6.8, -1.5, "#ffe2b0", 1.5, x === 0, "pendant");
  const sun = new THREE.DirectionalLight("#ffd7a0", 1.0); sun.position.set(-6, 6, 8); K.root.add(sun); K.root.add(new THREE.HemisphereLight("#b9c4d0", "#4a4036", 0.45));
  const ban = K.plane(4.8, 1.44, std({}), 0, 5.6, -7.9);
  const brd = K.plane(1.8, 1.1, std({}), -1.6, 1.6, -2.2, 0.25); K.box(1.9, 1.2, 0.05, std({ color: "#dcdcdc" }), -1.6, 1.6, -2.24, 0.25); for (const s of [-1, 1]) K.box(0.05, 1.6, 0.05, steel, -1.6 + s * 0.9, 0.8, -2.2);
  const deskC = K.box(0.9, 0.9, 0.9, crate, 1.0, 0.45, 0.2); void deskC;
  const pap = K.plane(0.6, 0.42, std({}), 1.0, 0.905, 0.2, 0.1, -Math.PI / 2);
  K.signs(ban, brd, pap, "chalk"); K.stripAt(0, -7.75, 24, 0);
  return { name: "warehouse", root: K.root, bg: "#1a1c20", setSigns: (s) => K.setSigns(s), flicker: (f) => K.flicker(f),
    marks: { center: [0.2, 1.4], left: [-2.6, 0.2], right: [2.6, 0.6], front: [0.2, 3.0], back: [0.2, -3.0], desk_front: [0.4, 1.0], desk_back: [1.6, -0.5], board: [-0.4, -1.6], banner: [-3.0, -6.4], door: [6.0, -6.0], safe: [-4.0, -2.0], window: [4.0, -3.4] },
    cams: { wides: [[V3(0.5, 2.0, 7.5), V3(0.4, 1.8, 5.5), V3(0, 2.5, -7), V3(0, 2.8, -7.5)], [V3(-4.5, 1.4, 4), V3(-3.5, 1.5, 3), V3(3, 1.4, -5), V3(3.5, 1.5, -5.5)], [V3(4.5, 3.0, 4.5), V3(3.5, 2.6, 3.4), V3(-3, 0.8, -3), V3(-3, 0.9, -3.6)]],
      desk: { a: V3(1.05, 1.55, 0.95), b: V3(1.0, 1.45, 0.8), look: V3(1.0, 0.9, 0.2), fov: 46 }, board: { a: V3(-1.0, 1.55, 0.2), b: V3(-1.2, 1.6, -0.5), look: V3(-1.6, 1.6, -2.2), fov: 48 }, banner: { a: V3(0.4, 2.2, -1.5), b: V3(0.2, 2.8, -3), look: V3(0, 5.5, -8), fov: 52 } } };
}

// ---------- 5. STAGE: keynote, giant LED wall, spotlights, audience silhouettes ----------
function stage(): SetDef {
  const K = new Kit();
  K.floor(26, 22, std({ color: "#0b0b0e", roughness: 0.3, metalness: 0.2 }));
  K.box(10, 0.1, 4.5, std({ color: "#121216", roughness: 0.25, metalness: 0.3 }), 0, 0.0, -3.2);
  K.box(10, 0.04, 0.05, new THREE.MeshBasicMaterial({ color: new THREE.Color("#3aa0ff").multiplyScalar(2) }), 0, 0.06, -0.95, 0, false);
  const wall = K.plane(9.6, 5.4, std({}), 0, 3.6, -5.4); K.box(9.9, 5.7, 0.1, std({ color: "#050505" }), 0, 3.6, -5.48);
  const ban = K.plane(4.0, 1.2, std({}), 0, 6.9, -5.4);
  const pod = K.box(0.7, 1.15, 0.5, std({ color: "#1d1f24", metalness: 0.5 }), 2.6, 0.58, -2.0); void pod;
  const pap = K.plane(0.6, 0.38, std({}), 2.6, 1.17, -1.9, 0, -Math.PI / 2 + 0.5);
  const key = new THREE.SpotLight("#fff1dc", 30, 14, 0.5, 0.6, 1.2); key.position.set(0.5, 5, 3.5); key.target.position.set(0, 1, -2.3); K.root.add(key, key.target);
  const sil = std({ color: "#050507", roughness: 1 });
  for (let r = 1; r < 4; r++) for (let i = 0; i < 14; i++) { const h = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.4, 4, 8), sil); h.position.set(-6.5 + i + (r % 2) * 0.5, 0.75 + r * 0.12, 2.2 + r * 1.1); K.add(h, false); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), sil); hd.position.set(h.position.x, h.position.y + 0.55, h.position.z); K.add(hd, false); }
  for (const [x, c] of [[-3.5, "#9fc8ff"], [0, "#ffffff"], [3.5, "#ffd6a0"]] as [number, string][]) { const sp = new THREE.SpotLight(c, 40, 16, 0.32, 0.5, 1.2); sp.position.set(x, 8, 2); sp.target.position.set(x * 0.4, 0.6, -2.5); sp.castShadow = x === 0; sp.shadow.mapSize.set(1024, 1024); K.root.add(sp, sp.target); K.glow(x, 7.8, 2, 1.4, 0.9); }
  const wallLight = new THREE.PointLight("#3aa0ff", 6, 10, 1.6); wallLight.position.set(0, 3, -3.5); K.root.add(wallLight); K.root.add(new THREE.HemisphereLight("#28324a", "#050505", 0.3));
  K.signs(ban, wall, pap, "screen");
  return { name: "stage", root: K.root, bg: "#020204", setSigns: (s) => K.setSigns(s), flicker: (f) => K.flicker(f),
    marks: { center: [0, -2.2], left: [-2.6, -2.6], right: [2.0, -2.2], front: [0, -1.5], back: [0, -4.2], desk_front: [2.0, -1.5], desk_back: [2.6, -2.7], board: [-3.2, -3.6], banner: [-1.4, -4.0], door: [-6.5, -3.0], safe: [3.6, -3.8], window: [-4.0, -2.0] },
    cams: { wides: [[V3(0, 4.2, 9.0), V3(0, 3.8, 7.6), V3(0, 2.0, -3), V3(0, 2.1, -3.2)], [V3(-4.5, 2.2, 1.2), V3(-3.8, 2.1, 0.6), V3(1, 1.8, -3), V3(1, 1.9, -3.4)], [V3(4.2, 1.9, 1.0), V3(3.6, 1.9, 0.4), V3(-1, 2.2, -4), V3(-1, 2.3, -4.2)]],
      desk: { a: V3(2.9, 1.65, -1.0), b: V3(2.8, 1.55, -1.2), look: V3(2.6, 1.16, -1.9), fov: 44 }, board: { a: V3(0, 2.6, 3.0), b: V3(0, 2.8, 1.8), look: V3(0, 3.6, -5.4), fov: 50 }, banner: { a: V3(0.3, 3.0, 2.0), b: V3(0.2, 3.6, 0.8), look: V3(0, 6.8, -5.4), fov: 50 } } };
}

// ---------- 6. OPEN OFFICE (social media HQ): desks with monitors, glass meeting room, plants ----------
function office(): SetDef {
  const K = new Kit();
  K.floor(18, 14, std({ map: (() => { const t = tex(tiles("#3b4048", "#363a42", 8, "#2a2e34")); t.repeat.set(2, 1.6); return t; })(), roughness: 0.85 }));
  const wall = std({ color: "#e8e6e1", roughness: 0.85 }); K.plane(18, 4, wall, 0, 2, -6); K.plane(14, 4, wall, -8, 2, 0, Math.PI / 2);
  K.plane(14, 3.6, new THREE.MeshBasicMaterial({ map: tex(skyline()), toneMapped: false }), 8.95, 2.0, 0, -Math.PI / 2);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), std({ color: "#d9d8d2" })); ceil.rotation.x = Math.PI / 2; ceil.position.y = 3.6; K.root.add(ceil);
  const deskM = std({ color: "#f3f1ec", roughness: 0.5 }), leg = std({ color: "#222", metalness: 0.6 }), mon = std({ map: tex(monitorC()), emissive: new THREE.Color("#ffffff"), emissiveMap: tex(monitorC()), emissiveIntensity: 0.8 });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const x = -5 + i * 2.2, z = -3.6 + r * 2.1; K.box(1.8, 0.05, 0.8, deskM, x, 0.74, z); K.box(0.04, 0.72, 0.7, leg, x - 0.85, 0.36, z); K.box(0.04, 0.72, 0.7, leg, x + 0.85, 0.36, z);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.34, 0.03), [leg, leg, leg, leg, mon, leg]); m.position.set(x - 0.3, 1.0, z - 0.2); K.add(m); K.box(0.4, 0.45, 0.4, std({ color: "#2a2d33" }), x, 0.45, z + 0.65); }
  const glass = new THREE.MeshPhysicalMaterial({ color: "#cfe6ff", roughness: 0.05, transmission: 0.6, thickness: 0.02, transparent: true, opacity: 0.35 });
  K.box(0.05, 2.6, 3.5, glass, 4.5, 1.3, -4.2, 0, false); K.box(3.0, 2.6, 0.05, glass, 6.0, 1.3, -2.45, 0, false);
  const pot = std({ color: "#c96f3b" }), leaf = std({ color: "#2f7a3a", flatShading: true }); for (const [x, z] of [[-7.2, -5.2], [3.8, 2.6], [-7.2, 3.2]]) { K.cyl(0.25, 0.5, pot, x, 0.25, z); const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1), leaf); l.position.set(x, 1.0, z); K.add(l); }
  for (const [x, z] of [[-3.5, -2.5], [1.0, -2.5], [-3.5, 1.5], [1.0, 1.5]]) K.lamp(x, 3.5, z, "#f4f0e6", 0.8, x === 1.0 && z === -2.5, "panel");
  K.root.add(new THREE.HemisphereLight("#dfe6f0", "#3a3530", 0.6));
  const ban = K.plane(3.4, 1.02, std({}), -1.5, 2.85, -5.95);
  const scr = K.plane(2.2, 1.24, std({}), 2.4, 1.7, -5.92); K.box(2.35, 1.38, 0.06, std({ color: "#050505" }), 2.4, 1.7, -5.96);
  const pap = K.plane(0.6, 0.42, std({}), 1.6, 0.775, 0.6, 0.1, -Math.PI / 2);
  K.signs(ban, scr, pap, "screen"); K.stripAt(0, -5.75, 18, 0);
  return { name: "office", root: K.root, bg: "#101218", setSigns: (s) => K.setSigns(s), flicker: (f) => K.flicker(f),
    marks: { center: [0.4, 2.8], left: [-2.4, 2.6], right: [2.8, 1.6], front: [0.4, 4.0], back: [0, -1.6], desk_front: [1.6, 1.6], desk_back: [1.2, -0.3], board: [3.4, -5.0], banner: [-2.8, -5.0], door: [-6.0, 4.6], safe: [6.0, -3.8], window: [7.0, 0.6] },
    cams: { wides: [[V3(-1.0, 1.7, 6.2), V3(-0.6, 1.6, 4.8), V3(0.5, 1.2, -3), V3(0.8, 1.3, -3.6)], [V3(5.5, 2.4, 4.5), V3(4.6, 2.1, 3.5), V3(-2, 1.0, -2), V3(-2.2, 1.1, -2.6)], [V3(-6, 1.2, 4), V3(-5, 1.3, 3.2), V3(2, 1.6, -3), V3(2.4, 1.7, -3.4)]],
      desk: { a: V3(1.75, 1.42, 1.3), b: V3(1.7, 1.35, 1.15), look: V3(1.6, 0.78, 0.6), fov: 46 }, board: { a: V3(1.6, 1.6, -2.0), b: V3(1.9, 1.7, -2.8), look: V3(2.4, 1.7, -5.9), fov: 48 }, banner: { a: V3(-1.0, 1.7, -1.5), b: V3(-1.2, 2.0, -2.6), look: V3(-1.5, 2.8, -6), fov: 50 } } };
}

// ---------- 0. the original counting room ----------
function ledgerRoom(gl: THREE.WebGLRenderer, scene: THREE.Scene): SetDef {
  const R = new Room(gl, scene); R.bagOnDesk.visible = false;
  return { name: "ledger", root: R.root, bg: "#120c08", setSigns: (s) => R.setSigns(s), flicker: (f) => R.flicker(f),
    marks: { banner: [-1.55, -2.75], desk_front: [-0.45, -0.5], desk_back: [DESK.x + 0.25, DESK.z - 0.75], board: [3.45, -1.75], center: [0.9, 0.5], left: [-2.4, -0.6], right: [2.4, -0.2], front: [0.6, 1.6], back: [0.2, -2.9], door: [-4.2, 1.6], window: [3.3, -2.7], safe: [-3.2, -2.4] },
    cams: { wides: [[V3(2.9, 1.55, 2.6), V3(1.9, 1.5, 1.3), V3(-0.3, 1.2, -1.9), V3(0.6, 1.3, -2.2)], [V3(-3.3, 1.3, 2.4), V3(-2.2, 1.45, 1.2), V3(0.4, 1.1, -2.2), V3(-0.4, 1.2, -2.4)], [V3(0.4, 2.1, 3.4), V3(0.6, 1.8, 2.4), V3(0.2, 0.9, -2), V3(0.3, 1.0, -2.3)]],
      desk: { a: V3(DESK.x - 0.05, 1.55, DESK.z + 0.75), b: V3(DESK.x + 0.1, 1.4, DESK.z + 0.6), look: V3(DESK.x + 0.05, 0.88, DESK.z + 0.08), fov: 46 },
      board: { a: V3(1.35, 1.45, -0.4), b: V3(1.7, 1.45, -0.95), look: V3(CHALK.x, 1.45, CHALK.z), fov: 48 }, banner: { a: V3(-1.2, 1.5, -0.6), b: V3(-1.5, 1.6, -1.3), look: V3(BANNER.x, BANNER.y - 0.15, BANNER.z), fov: 50 } } };
}

export const SET_NAMES = ["ledger", "datacenter", "fab", "boardroom", "warehouse", "stage", "office"];
const BUILDERS: Record<string, (gl: THREE.WebGLRenderer, scene: THREE.Scene) => SetDef> = { ledger: ledgerRoom, datacenter: dataCenter, fab, boardroom, warehouse, stage, office };
export function buildSet(name: string, gl: THREE.WebGLRenderer, scene: THREE.Scene): SetDef { return (BUILDERS[name] ?? BUILDERS.ledger)(gl, scene); }
void lin; void V;
