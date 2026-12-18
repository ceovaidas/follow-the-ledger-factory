// TOON film: every shot is a code-drawn SVG illustration (written by Claude from the style guide), brought to life here:
// slow camera moves, element animations (data-anim), counting numbers, the round-headed cast (<g data-char>), word-by-word cards.
import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing, type CalculateMetadataFunction } from "remotion";
import { Character } from "./Char";

export type Cam = { from?: [number, number, number]; to?: [number, number, number] };
export type ToonShot = { a: number; b: number; svg?: string; card?: string; cam?: Cam };
export type Toon = { fps: number; frames: number; width: number; height: number; title?: string; shots: ToonShot[] };
export const calcToon: CalculateMetadataFunction<Toon> = ({ props }) => ({ durationInFrames: Math.max(30, props.frames), fps: props.fps || 30, width: 1920, height: 1080 });

const fontCss = `@font-face{font-family:Hand;src:url(${staticFile("fonts/Kalam_700Bold.ttf")}) format("truetype");}
@font-face{font-family:Block;src:url(${staticFile("fonts/ArchivoBlack-Regular.ttf")}) format("truetype");}`;
const ease = Easing.bezier(0.33, 0, 0.2, 1);
const cache = new Map<string, Element | null>();
const parse = (svg: string) => {
  if (!cache.has(svg)) {
    let root: Element | null = null;
    try { const d = new DOMParser().parseFromString(svg, "image/svg+xml"); root = d.querySelector("parsererror") ? null : d.documentElement; } catch { root = null; }
    cache.set(svg, root);
  }
  return cache.get(svg)!;
};
const camel = (s: string) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const styleObj = (s: string) => Object.fromEntries(s.split(";").map((x) => x.split(":")).filter((x) => x.length === 2).map(([k, v]) => [camel(k.trim()), v.trim()]));

type Ctx = { t: number; fps: number; f: number; key: number };
function anim(el: Element, ctx: Ctx): React.CSSProperties | null {
  const a = el.getAttribute("data-anim"); if (!a) return null;
  const d = Number(el.getAttribute("data-delay") ?? 0), dur = Number(el.getAttribute("data-dur") ?? 0.6);
  const tt = ctx.t - d, p = Math.max(0, Math.min(1, tt / dur)), e = ease(p);
  const sp = spring({ frame: Math.round(tt * ctx.fps), fps: ctx.fps, config: { damping: 12, stiffness: 140 } });
  const base: React.CSSProperties = { transformBox: "fill-box", transformOrigin: "center" };
  switch (a) {
    case "pop": return { ...base, transform: `scale(${tt < 0 ? 0 : sp})`, opacity: tt < 0 ? 0 : 1 };
    case "fade": return { opacity: e };
    case "slide-left": return { transform: `translateX(${(1 - e) * 260}px)`, opacity: Math.min(1, p * 2) };
    case "slide-right": return { transform: `translateX(${(e - 1) * 260}px)`, opacity: Math.min(1, p * 2) };
    case "slide-up": return { transform: `translateY(${(1 - e) * 200}px)`, opacity: Math.min(1, p * 2) };
    case "slide-down": return { transform: `translateY(${(e - 1) * 200}px)`, opacity: Math.min(1, p * 2) };
    case "drop": return { transform: `translateY(${(1 - sp) * -500}px)`, opacity: tt < 0 ? 0 : 1 };
    case "grow-y": return { transformBox: "fill-box", transformOrigin: "bottom", transform: `scaleY(${e})` };
    case "grow-x": return { transformBox: "fill-box", transformOrigin: "left", transform: `scaleX(${e})` };
    case "draw": return { strokeDasharray: 1, strokeDashoffset: 1 - e };
    case "swing": return { ...base, transformOrigin: "top", transform: `rotate(${Math.sin(ctx.t * 2.4) * 6}deg)` };
    case "float": return { transform: `translateY(${Math.sin(ctx.t * 1.8 + ctx.key) * 10}px)` };
    case "pulse": return { ...base, transform: `scale(${1 + Math.sin(ctx.t * 4) * 0.04})` };
    case "flicker": return { opacity: 0.75 + 0.25 * Math.sin(ctx.t * 9 + ctx.key) * Math.sin(ctx.t * 3.3) };
    case "spin": return { ...base, transform: `rotate(${ctx.t * 90}deg)` };
    case "shake": return { transform: `translate(${Math.sin(ctx.t * 40) * (tt > 0 && tt < 0.5 ? 8 : 0)}px,0)` };
    case "rise": return { transform: `translateY(${-e * Number(el.getAttribute("data-dist") ?? 120)}px)` };
    case "fall": return { transform: `translateY(${e * Number(el.getAttribute("data-dist") ?? 120)}px)` };
    default: return null;
  }
}

function toReact(node: Node, ctx: Ctx): React.ReactNode {
  if (node.nodeType === 3) return node.textContent;
  if (node.nodeType !== 1) return null;
  const el = node as Element, tag = el.tagName;
  if (tag === "script" || tag === "foreignObject") return null;
  ctx.key++;
  const props: Record<string, unknown> = { key: ctx.key };
  for (const at of Array.from(el.attributes)) {
    const n = at.name;
    if (n.startsWith("data-") || n === "xmlns" || n.startsWith("xmlns:")) continue;
    if (n === "class") props.className = at.value;
    else if (n === "style") props.style = styleObj(at.value);
    else if (n === "xlink:href") props.href = at.value;
    else props[camel(n)] = at.value;
  }
  const an = anim(el, ctx);
  if (an) props.style = { ...(props.style as object), ...an };
  if (el.getAttribute("data-anim") === "draw") props.pathLength = 1;
  if (el.hasAttribute("data-char")) {
    const g = (k: string) => el.getAttribute("data-" + k) ?? undefined;
    return React.createElement("g", props, <Character skin={g("skin")} hair={g("hair")} hairColor={g("hair-color")} glasses={g("glasses")} outfit={g("outfit")} shirt={g("shirt")}
      tie={g("tie")} pose={g("pose")} face={g("face")} facing={g("facing")} talk={g("talk") === "1"} t={ctx.t} seed={ctx.key} />);
  }
  if (tag === "text" && el.hasAttribute("data-count")) {
    const to = Number(el.getAttribute("data-count")), d = Number(el.getAttribute("data-delay") ?? 0.2);
    const v = to * ease(Math.max(0, Math.min(1, (ctx.t - d) / 1.4)));
    return React.createElement("text", props, `${el.getAttribute("data-prefix") ?? ""}${Math.round(v).toLocaleString("en-US")}${el.getAttribute("data-suffix") ?? ""}`);
  }
  const kids = Array.from(el.childNodes).map((c) => toReact(c, ctx));
  return React.createElement(tag, props, ...kids);
}

const Shot: React.FC<{ s: ToonShot; f: number; fps: number }> = ({ s, f, fps }) => {
  const t = (f - s.a) / fps, len = (s.b - s.a) / fps;
  if (s.card) {
    const words = s.card.split(/\s+/), per = Math.min(0.32, (len * 0.6) / Math.max(1, words.length));
    return <AbsoluteFill style={{ background: "#000", justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontFamily: "Hand", color: "#f4f1ea", fontSize: 76, maxWidth: 1500, textAlign: "center", lineHeight: 1.25 }}>
        {words.map((w, i) => <span key={i} style={{ opacity: t > i * per ? 1 : 0 }}>{w} </span>)}</div></AbsoluteFill>;
  }
  const root = s.svg ? parse(s.svg) : null;
  if (!root) return <AbsoluteFill style={{ background: "#0d1017" }} />;
  const p = ease(Math.min(1, t / Math.max(0.5, len)));
  const A = s.cam?.from ?? [960, 540, 1.0], B = s.cam?.to ?? [960, 540, 1.07];
  const cx = A[0] + (B[0] - A[0]) * p, cy = A[1] + (B[1] - A[1]) * p, z = A[2] + (B[2] - A[2]) * p;
  const ctx: Ctx = { t, fps, f, key: 0 };
  const kids = Array.from(root.childNodes).map((c) => toReact(c, ctx));
  return <AbsoluteFill style={{ background: "#0d1017" }}>
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(960 540) scale(${z}) translate(${-cx} ${-cy})`}>{kids}</g>
    </svg></AbsoluteFill>;
};

export const ToonComp: React.FC<Toon> = (p) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  const s = p.shots.find((x) => f >= x.a && f < x.b) ?? p.shots[p.shots.length - 1];
  const fadeIn = interpolate(f, [0, 10], [1, 0], { extrapolateRight: "clamp" }), fadeOut = interpolate(f, [p.frames - 24, p.frames], [0, 1], { extrapolateLeft: "clamp" });
  return <AbsoluteFill style={{ background: "#000" }}>
    <style>{fontCss}</style>
    {s && <Shot s={s} f={f} fps={fps} />}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(0,0,0,0.35) 100%)" }} />
    <AbsoluteFill style={{ background: "#000", opacity: Math.max(fadeIn, fadeOut) }} />
  </AbsoluteFill>;
};
