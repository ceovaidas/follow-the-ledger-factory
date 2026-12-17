// THE GENERIC FILM: plays a timeline (scenes with narration timing, shot, actors with acting presets, in-world signs)
// in the approved Follow The Ledger look. One counting-room set; cuts at scene changes plus a new set-up every ~3 s.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, staticFile, type CalculateMetadataFunction } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { type Signs } from "./set";
import { buildSet, type SetDef } from "./sets";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { paint, W as CW, H as CH, FEET_Y, type Style, type Pose } from "./draw";
import { poseAt, type Key } from "./motion";
import { styleFor, type CastSpec } from "./cast";

export type Actor = { id: string; mark: string; acting: string; target?: string };
export type Shot = { type: "wide" | "hero" | "two" | "desk" | "board" | "banner"; a?: string; b?: string };
export type Scene = { start: number; end: number; set?: string; shot: Shot; actors: Actor[]; signs?: Signs; beats?: { hit?: number; shock?: number } };
export type Timeline = { fps: number; frames: number; width: number; height: number; cast: Record<string, CastSpec>; scenes: Scene[] };

export const calcMeta: CalculateMetadataFunction<Timeline> = ({ props }) => ({ durationInFrames: Math.max(1, props.frames), fps: props.fps || 30, width: props.width || 1920, height: props.height || 1080 });

const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const seg = (f: number, a: number, b: number) => ease((f - a) / Math.max(1, b - a));
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const L = (a: THREE.Vector3, b: THREE.Vector3, t: number) => a.clone().lerp(b, t);

// ---------- marks (metres, floor plane) ----------
let MARKS: Record<string, [number, number]> = {};
const markPos = (m: string, k: number) => { const p = MARKS[m] ?? MARKS.center ?? [0, 0]; return V(p[0] + [0, 0.6, -0.6, 1.2][k % 4], 0, p[1] + (k > 0 ? 0.25 : 0)); };

// ---------- acting presets: keys relative to the scene (a = start, n = length) ----------
const BASE: Pose = { lean: 0, bodyX: 0, bodyY: 0, sq: 0, headRot: 0, headDX: 0, headDY: 0, armL: [-70, 230], armR: [70, 230], footL: -75, footR: 75, face: { eyes: "rest", mouth: "leaf" }, sweat: 0, steam: 0, rage: 0, pop: 0, bag: 0 };
export const hitAt = (a: number, n: number) => a + Math.min(10, Math.max(6, Math.round(n * 0.15)));
export const shockAt = (a: number, n: number) => a + Math.max(14, Math.round(n * 0.35));
function acting(name: string, a: number, n: number): Key[] {
  const h = hitAt(a, n), s = shockAt(a, n);
  switch (name) {
    case "present": return [{ f: a, face: { eyes: "rest", mouth: "smirk" }, armL: [-110, -40] }, { f: h - 2, lean: 5, armL: [-40, 20], face: { eyes: "squint", mouth: "smirk" } },
      { f: h, lean: -8, bodyY: 10, sq: -0.04, armL: [-230, -200], footL: -110, headRot: -4, face: { eyes: "rest", mouth: "smirk" } }, { f: h + 14, lean: 4, bodyY: 0, sq: 0.05, headRot: 8 }, { f: h + 26, lean: 0, sq: 0, headRot: 0, armL: [-170, -170] }];
    case "slam": return [{ f: a, face: { eyes: "rest", mouth: "smirk" }, armR: [110, -250], bag: 1 }, { f: h - 2, lean: 6, armR: [70, -330], face: { eyes: "squint", mouth: "grin" } },
      { f: h, lean: -10, bodyY: 16, sq: -0.05, armR: [230, 150], footR: 130, headRot: 6, face: { eyes: "rest", mouth: "leaf", brows: -1 } }, { f: h + 1, bag: 0 }, { f: h + 14, lean: 4, bodyY: 0, sq: 0.05, headRot: -8 }, { f: h + 28, lean: 0, sq: 0, headRot: 0, armR: [120, 180], footR: 75 }];
    case "read": return [{ f: a, face: { eyes: "rest", mouth: "leaf", look: -0.4 }, armL: [-60, 150], armR: [60, 150], headDY: 12, headRot: -6 }, { f: a + Math.round(n * 0.4), face: { eyes: "squint", mouth: "leaf", look: -0.4 } }, { f: a + Math.round(n * 0.7), face: { eyes: "open", mouth: "squiggle", brows: 1 }, headDY: 4 }];
    case "stare": return [{ f: a, face: { eyes: "rest", mouth: "leaf", look: 0 }, armL: [-60, 200], armR: [60, 200] }];
    case "shock": return [{ f: a, face: { eyes: "rest", mouth: "leaf" } }, { f: s - 10, face: { eyes: "open", mouth: "leaf" } }, { f: s - 7, face: { eyes: "squint", mouth: "leaf" } }, { f: s - 4, face: { eyes: "open", mouth: "squiggle" } },
      { f: s, face: { eyes: "shock", mouth: "o" }, pop: 0.05, bodyY: -18, armL: [-110, -120], armR: [110, -120] }, { f: s + 6, bodyY: 8, sq: -0.04 }, { f: s + 12, bodyY: 0, sq: 0, pop: 0 }];
    case "rage": return [{ f: a, face: { eyes: "rest", mouth: "teeth", brows: -1 }, rage: 1, armL: [-120, 60], armR: [120, 60], lean: -6 }];
    case "sweat": return [{ f: a, face: { eyes: "open", mouth: "squiggle", brows: 1 }, sweat: 1, armL: [-50, 40], armR: [50, 40] }, { f: a + Math.round(n * 0.5), face: { eyes: "squint", mouth: "squiggle", brows: 1 }, headRot: -10 }];
    case "point": return [{ f: a, face: { eyes: "rest", mouth: "smirk" } }, { f: h - 2, lean: 4 }, { f: h, armR: [250, -160], lean: -5, face: { eyes: "rest", mouth: "smirk" } }];
    case "happy": return [{ f: a, face: { eyes: "happy", mouth: "smirk" }, armL: [-90, 60], armR: [90, 60] }];
    case "sad": return [{ f: a, face: { eyes: "pain", mouth: "squiggle", brows: 1 }, lean: 6, headDY: 14, armL: [-40, 240], armR: [40, 240] }];
    case "shrug": return [{ f: a, face: { eyes: "rest", mouth: "smirk", brows: 1 } }, { f: h, armL: [-200, -40], armR: [200, -40], bodyY: 8, headRot: 8 }, { f: h + 20, bodyY: 0 }];
    case "count": return [{ f: a, face: { eyes: "happy", mouth: "grin" }, armL: [-30, 120], armR: [30, 120] }, ...Array.from({ length: Math.floor(n / 8) }, (_, i) => ({ f: a + 6 + i * 8, armR: [i % 2 ? 60 : 10, i % 2 ? 100 : 130] as [number, number] }))];
    case "talk": return [{ f: a, face: { eyes: "open", mouth: "smirk" } }, ...Array.from({ length: Math.floor(n / 24) }, (_, i) => ({ f: a + 8 + i * 24, armR: [i % 2 ? 180 : 120, i % 2 ? -60 : 40] as [number, number], face: { eyes: (i % 3 ? "open" : "rest") as "open", mouth: (i % 2 ? "grin" : "smirk") as "grin" } }))];
    case "walk_in": case "sneak_out": return [{ f: a, face: name === "walk_in" ? { eyes: "rest", mouth: "smirk" } : { eyes: "open", mouth: "squiggle", brows: 1 }, sweat: name === "sneak_out" ? 1 : 0, armL: [-50, 60], armR: [50, 60] }];
    default: return [{ f: a, face: { eyes: "rest", mouth: "leaf" } }];
  }
}

// ---------- cards ----------
const CARD_H = 1.95, CARD_W = (CARD_H * CW) / CH, FOOT_OFF = ((CH - FEET_Y) / CH) * CARD_H;
class Card {
  canvas = document.createElement("canvas"); tex: THREE.CanvasTexture; mesh: THREE.Mesh; g: CanvasRenderingContext2D;
  constructor(parent: THREE.Object3D, public style: Style) {
    this.canvas.width = CW; this.canvas.height = CH; this.g = this.canvas.getContext("2d")!;
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const geo = new THREE.PlaneGeometry(CARD_W, CARD_H); geo.translate(0, CARD_H / 2 - FOOT_OFF, 0);
    this.mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.4, toneMapped: false }));
    this.mesh.castShadow = true; this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5 });
    parent.add(this.mesh);
  }
  draw(p: Pose, pos: THREE.Vector3, cam: THREE.Camera, flip: boolean) {
    paint(this.g, this.style, p); this.tex.needsUpdate = true; this.mesh.visible = true;
    this.mesh.position.copy(pos); const d = cam.position.clone().sub(pos); this.mesh.rotation.y = Math.atan2(d.x, d.z); this.mesh.scale.x = flip ? -1 : 1;
  }
}

// ---------- camera ----------
const VV = (v: [number, number, number]) => V(v[0], v[1], v[2]);
function heroCam(p: THREE.Vector3, k: number, side: number, front: THREE.Vector3): { pos: THREE.Vector3; look: THREE.Vector3 } {
  const dir = front.clone().sub(p).setY(0).normalize(), lat = V(-dir.z, 0, dir.x).multiplyScalar(side * 0.5);
  const dist = 2.9 - 0.5 * k, pos = p.clone().add(dir.multiplyScalar(dist)).add(lat); pos.y = 1.35 + 0.05 * side;
  return { pos, look: p.clone().setY(1.3) };
}
type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number };
function shotCam(set: SetDef, shot: Shot, k: number, var_: number, pos: Record<string, THREE.Vector3>): Cam {
  const side = var_ % 2 ? -1 : 1, C = set.cams, w0 = C.wides[0], front = VV(w0[1]).setY(0);
  const fixed = (c: { a: [number, number, number]; b: [number, number, number]; look: [number, number, number]; fov: number }) => ({ pos: L(VV(c.a).add(V(0.12 * side, 0, 0)), VV(c.b), k), look: VV(c.look), fov: c.fov });
  switch (shot.type) {
    case "hero": { const p = pos[shot.a ?? ""] ?? V(0, 0, 0); return { ...heroCam(p, k, side, front), fov: 50 }; }
    case "two": { const a = pos[shot.a ?? ""] ?? V(0, 0, 0), b = pos[shot.b ?? ""] ?? a.clone().add(V(1, 0, 0)); const m = a.clone().add(b).multiplyScalar(0.5), d = a.distanceTo(b);
      const dir = front.clone().sub(m).setY(0).normalize(); const p2 = m.clone().add(dir.multiplyScalar(2.4 + d * 0.9 - 0.4 * k)); p2.y = 1.4; p2.x += side * 0.4; return { pos: p2, look: m.setY(1.15), fov: 54 }; }
    case "desk": return fixed(C.desk);
    case "board": return fixed(C.board);
    case "banner": return fixed(C.banner);
    default: { const w = C.wides[var_ % C.wides.length]; return { pos: L(VV(w[0]), VV(w[1]), k), look: L(VV(w[2]), VV(w[3]), k), fov: 56 }; }
  }
}
/** inside a long scene: a new set-up every ~3 s, alternating the planned shot with a wide or a hero of another actor */
function setupAt(sc: Scene, f: number, idx: number): { shot: Shot; a: number; b: number; var_: number } {
  const n = sc.end - sc.start, parts = Math.max(1, Math.round(n / 90)), len = n / parts, i = Math.min(parts - 1, Math.floor((f - sc.start) / len));
  const a = Math.round(sc.start + i * len), b = Math.round(sc.start + (i + 1) * len);
  if (i % 2 === 0) return { shot: sc.shot, a, b, var_: idx + i };
  const others = sc.actors.filter((x) => x.id !== sc.shot.a);
  const alt: Shot = sc.shot.type === "wide" ? (sc.actors[0] ? { type: "hero", a: sc.actors[0].id } : { type: "board" }) : others[0] ? { type: "hero", a: others[0].id } : { type: "wide" };
  return { shot: alt, a, b, var_: idx + i + 1 };
}

const Inner: React.FC<{ tl: Timeline }> = ({ tl }) => {
  const f = useCurrentFrame();
  const { camera, scene, gl } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const world = useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.92; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.2; pm.dispose();
    const g = new THREE.Group(); return { g, sets: {} as Record<string, SetDef> };
  }, [gl, scene]);
  const cards = useMemo(() => Object.fromEntries(Object.entries(tl.cast).map(([id, c]) => [id, new Card(world.g, styleFor(c))])), [world, tl]);
  const si = Math.max(0, tl.scenes.findIndex((s) => f >= s.start && f < s.end)), sc = tl.scenes[si] ?? tl.scenes[tl.scenes.length - 1];
  const setName = sc.set || "ledger";
  if (!world.sets[setName]) { world.sets[setName] = buildSet(setName, gl, scene); world.g.add(world.sets[setName].root); }
  const room = world.sets[setName];
  Object.values(world.sets).forEach((s2) => (s2.root.visible = s2 === room));
  scene.background = new THREE.Color(room.bg); MARKS = room.marks;
  room.setSigns(sc.signs ?? {}); room.flicker(f);
  const n = sc.end - sc.start;
  // actor positions (walk_in / sneak_out move between the door and the mark)
  const pos: Record<string, THREE.Vector3> = {};
  sc.actors.forEach((ac, i) => { const m = markPos(ac.mark, sc.actors.slice(0, i).filter((x) => x.mark === ac.mark).length), door = V(MARKS.door[0], 0, MARKS.door[1]);
    pos[ac.id] = ac.acting === "walk_in" ? L(door, m, seg(f, sc.start, sc.start + n * 0.5)) : ac.acting === "sneak_out" ? L(m, door, seg(f, sc.start + n * 0.25, sc.end)) : m; });
  // camera
  const su = setupAt(sc, f, si), c = shotCam(room, su.shot, seg(f, su.a, su.b + 2), su.var_, pos);
  const shockF = sc.actors.some((x) => x.acting === "shock") ? shockAt(sc.start, n) : -1, punch = shockF >= 0 && f >= shockF ? 1 + 0.2 * Math.exp(-(f - shockF) / 9) : 1;
  const hitF = sc.actors.some((x) => x.acting === "slam") ? hitAt(sc.start, n) : -1, j = hitF >= 0 && f >= hitF && f < hitF + 4 ? [0.03, -0.025, 0.02, -0.01][f - hitF] : 0;
  cam.position.copy(c.pos).add(V(j, -j, 0)); cam.up.set(0, 1, 0); cam.lookAt(c.look);
  const fov = c.fov / punch; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
  // actors
  Object.values(cards).forEach((cd) => (cd.mesh.visible = false));
  sc.actors.forEach((ac, i) => { const cd = cards[ac.id]; if (!cd) return;
    const p = poseAt(acting(ac.acting, sc.start, n), f, BASE, { a: 1, seed: i * 3 + 1 });
    if (p.rage! > 0.5) p.steam = (f % 24) / 24;
    const moving = ac.acting === "walk_in" ? f < sc.start + n * 0.5 : ac.acting === "sneak_out" ? f > sc.start + n * 0.25 : false; if (moving) p.bodyY += 10 * Math.abs(Math.sin(f * 0.45));
    const flip = pos[ac.id].x > 0.6; cd.draw(p, pos[ac.id], cam, flip); });
  return <primitive object={world.g} dispose={null} />;
};

const useFonts = () => {
  const [ok, setOk] = useState(false), [h] = useState(() => delayRender("fonts", { timeoutInMilliseconds: 60000 }));
  useEffect(() => { Promise.all([
    new FontFace("Kalam", `url(${staticFile("fonts/Kalam_700Bold.ttf")})`, { weight: "bold" }).load(),
    new FontFace("Archivo Black", `url(${staticFile("fonts/ArchivoBlack-Regular.ttf")})`).load(),
  ]).then((fs) => fs.forEach((x) => (document as unknown as { fonts: FontFaceSet }).fonts.add(x))).catch(console.error).finally(() => { setOk(true); continueRender(h); }); }, [h]);
  return ok;
};
const Cinema: React.FC = () => {
  const f = useCurrentFrame(), bar = 131;
  return (<>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 75% at 50% 50%, rgba(0,0,0,0) 58%, rgba(8,4,2,0.55) 100%)" }} />
    <AbsoluteFill style={{ opacity: 0.09, mixBlendMode: "overlay" }}>
      <svg width="100%" height="100%"><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 97} /></filter><rect width="100%" height="100%" filter="url(#g)" /></svg>
    </AbsoluteFill>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: bar, background: "#000" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: bar, background: "#000" }} />
  </>);
};
export const Story: React.FC<Timeline> = (tl) => {
  const ok = useFonts();
  return (
    <AbsoluteFill style={{ background: "#120c08" }}>
      {ok && tl.scenes?.length > 0 && (
        <ThreeCanvas width={tl.width || 1920} height={tl.height || 1080} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 56, near: 0.05, far: 60 }}>
          <Inner tl={tl} />
        </ThreeCanvas>
      )}
      <Cinema />
    </AbsoluteFill>
  );
};
