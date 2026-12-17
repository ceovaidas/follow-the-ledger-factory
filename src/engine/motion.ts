// rick16 · MOTION FILTER: pose keys are steps; each step goes through a 2nd-order response
// (rise in 2-3 frames, ~7% overshoot, settled by ~10 frames). Faces swap on a single frame (no in-betweens).
import type { Pose, Face } from "./draw";
const Z = 0.65, WN = 0.62, WD = WN * Math.sqrt(1 - Z * Z);
const resp = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-Z * WN * t) * (Math.cos(WD * t) + (Z / Math.sqrt(1 - Z * Z)) * Math.sin(WD * t)));
type Num = keyof Omit<Pose, "face" | "armL" | "armR">;
export type Key = { f: number } & Partial<Omit<Pose, "face">> & { face?: Partial<Face> };
/** spring a numeric channel through its keyed steps */
function chan(keys: Key[], get: (k: Key) => number | undefined, f: number, base: number) {
  let v = base, prev = base;
  for (const k of keys) { const x = get(k); if (x === undefined) continue; if (k.f > f) break; v += (x - prev) * resp(f - k.f); prev = x; }
  return v;
}
export function poseAt(keys: Key[], f: number, base: Pose, idle = { a: 1, seed: 0 }): Pose {
  const n = (name: Num) => chan(keys, (k) => k[name] as number | undefined, f, base[name] as number);
  const arm = (side: "armL" | "armR", i: 0 | 1) => chan(keys, (k) => (k[side] ? k[side]![i] : undefined), f, base[side][i]);
  let face: Face = { ...base.face }; for (const k of keys) if (k.f <= f && k.face) face = { ...face, ...k.face };
  // restless idle: hips, rock and head on mismatched periods so the weight never settles
  const s = idle.seed, a = idle.a;
  const p: Pose = {
    lean: n("lean") + a * 2.2 * Math.sin(f * 0.071 + s), bodyX: n("bodyX") + a * 6 * Math.sin(f * 0.053 + s * 2),
    bodyY: n("bodyY") + a * 4 * Math.max(0, Math.sin(f * 0.091 + s * 3)), sq: n("sq"),
    headRot: n("headRot") + a * 3 * Math.sin(f * 0.117 + s * 5), headDX: n("headDX") + a * 4 * Math.sin(f * 0.083 + s), headDY: n("headDY") + a * 3 * Math.sin(f * 0.131 + s * 4),
    armL: [arm("armL", 0), arm("armL", 1)], armR: [arm("armR", 0), arm("armR", 1)], footL: n("footL"), footR: n("footR"),
    face, sweat: n("sweat"), steam: n("steam"), rage: n("rage"), pop: n("pop"),
  };
  // blink every 2.3-5 s (single frames)
  const bl = (f + s * 37) % 113; if ((bl < 3) && !["shock", "happy", "squint"].includes(face.eyes)) p.face = { ...face, eyes: "squint" };
  return p;
}
