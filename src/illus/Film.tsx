// ILLUSTRATED STORY film: painted stills with slow camera moves and dissolves, big on-picture numbers,
// a corner panel (age / year / money), chapter cards, a portfolio chart, film grain and vignette.
import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, type CalculateMetadataFunction } from "remotion";

export type Ov = { type: "big" | "counter" | "label" | "drop" | "chart"; text?: string; sub?: string; to?: number; prefix?: string; label?: string };
export type Shot = { a: number; b: number; src: string; move: string; ov?: Ov | null };
export type Film = { fps: number; frames: number; width: number; height: number; title?: string; shots: Shot[];
  huds: { a: number; rows: [string, string][] }[]; chapters: { a: number; n: number; title: string }[]; series?: [number, number, number][] | null };

export const calcFilm: CalculateMetadataFunction<Film> = ({ props }) => ({ durationInFrames: Math.max(30, props.frames), fps: props.fps || 30, width: 1920, height: 1080 });

const XF = 12; // dissolve length
const FONT = "LedgerBlock";
const fontCss = `@font-face{font-family:${FONT};src:url(${staticFile("fonts/ArchivoBlack-Regular.ttf")}) format("truetype");}`;
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const ease = Easing.bezier(0.33, 0, 0.2, 1);

const Picture: React.FC<{ s: Shot; f: number; i: number }> = ({ s, f, i }) => {
  const len = s.b - s.a + XF, p = Math.min(1, Math.max(0, (f - s.a) / len)), e = ease(p);
  const op = interpolate(f, [s.a, s.a + XF], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  let sc = 1.06, x = 0, y = 0;
  const side = i % 2 ? 1 : -1;
  switch (s.move) {
    case "pull": sc = 1.2 - 0.13 * e; break;
    case "pan_left": sc = 1.14; x = 3.2 - 6.4 * e; break;
    case "pan_right": sc = 1.14; x = -3.2 + 6.4 * e; break;
    case "rise": sc = 1.14; y = 3 - 6 * e; break;
    default: sc = 1.05 + 0.13 * e; x = side * 1.2 * e;
  }
  return <AbsoluteFill style={{ opacity: op, overflow: "hidden" }}>
    <Img src={staticFile(s.src)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `translate(${x}%, ${y}%) scale(${sc})` }} />
  </AbsoluteFill>;
};

const shadow = "0 6px 0 rgba(0,0,0,0.35), 0 0 40px rgba(0,0,0,0.55)";
const Overlay: React.FC<{ s: Shot; f: number; fps: number; series?: Film["series"] }> = ({ s, f, fps, series }) => {
  const o = s.ov; if (!o) return null;
  const t = f - s.a - 6, inn = spring({ frame: t, fps, config: { damping: 14, stiffness: 120 } });
  const out = interpolate(f, [s.b - 6, s.b + XF - 4], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (t < 0) return null;
  const base: React.CSSProperties = { position: "absolute", fontFamily: FONT, color: "#fff7e6", textShadow: shadow, opacity: out };
  if (o.type === "big") return <div style={{ ...base, left: 0, right: 0, top: "34%", textAlign: "center", transform: `scale(${0.6 + 0.4 * inn})` }}>
    <div style={{ fontSize: 150, lineHeight: 1, color: "#ffd166", letterSpacing: 2 }}>{o.text}</div>
    {o.sub && <div style={{ fontSize: 46, marginTop: 18, opacity: inn }}>{o.sub}</div>}</div>;
  if (o.type === "counter") { const v = (o.to ?? 0) * ease(Math.min(1, t / (fps * 1.6)));
    return <div style={{ ...base, left: 0, right: 0, top: "36%", textAlign: "center", opacity: out * Math.min(1, inn * 1.5) }}>
      {o.label && <div style={{ fontSize: 44, letterSpacing: 6, marginBottom: 10 }}>{o.label}</div>}
      <div style={{ fontSize: 140, color: "#ffd166" }}>{o.prefix ?? ""}{fmt(v)}</div></div>; }
  if (o.type === "label") return <div style={{ ...base, left: 90, bottom: 110, fontSize: 40, letterSpacing: 4, padding: "12px 22px", background: "rgba(10,12,18,0.62)",
    borderLeft: "8px solid #ffd166", transform: `translateX(${(1 - inn) * -60}px)`, textShadow: "none" }}>{o.text}</div>;
  if (o.type === "drop") return <div style={{ ...base, left: 0, right: 0, top: "30%", textAlign: "center", fontSize: 220, color: "#ff4d4d",
    transform: `rotate(-8deg) scale(${1.6 - 0.6 * inn})`, opacity: out * Math.min(1, inn * 2) }}>{o.text}</div>;
  if (o.type === "chart" && series?.length) {
    const upto = o.to ?? series[series.length - 1][0], data = series.filter((d) => d[0] <= upto);
    const W = 1200, H = 480, maxV = Math.max(...data.map((d) => d[2]), 1), n = data.length;
    const draw = Math.min(1, t / (fps * 2.2)), k = Math.max(1, Math.floor(1 + (n - 1) * draw));
    const pt = (d: [number, number, number], j: number, v: number) => `${(j / Math.max(1, n - 1)) * W},${H - (v / maxV) * H}`;
    const val = data.slice(0, k).map((d, j) => pt(d, j, d[2])).join(" "), inv = data.slice(0, k).map((d, j) => pt(d, j, d[1])).join(" ");
    const last = data[k - 1];
    return <div style={{ ...base, left: 330, top: 270, width: W, height: H + 110, background: "rgba(8,10,16,0.72)", borderRadius: 18, padding: 30, textShadow: "none", opacity: out * Math.min(1, inn * 1.5) }}>
      <svg width={W} height={H} style={{ overflow: "visible" }}>
        <polyline points={inv} fill="none" stroke="#9fb4c8" strokeWidth={5} strokeDasharray="10 8" />
        <polyline points={val} fill="none" stroke="#ffd166" strokeWidth={8} strokeLinejoin="round" />
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34, marginTop: 16 }}>
        <span>{data[0][0]}</span><span style={{ color: "#9fb4c8" }}>PUT IN ${fmt(last[1])}</span><span style={{ color: "#ffd166" }}>WORTH ${fmt(last[2])}</span><span>{last[0]}</span></div></div>;
  }
  return null;
};

const Hud: React.FC<{ huds: Film["huds"]; f: number }> = ({ huds, f }) => {
  let h: Film["huds"][number] | undefined; for (const x of huds) if (x.a <= f) h = x;
  if (!h) return null;
  const flip = interpolate(f - h.a, [0, 8], [0.4, 1], { extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", right: 70, top: 60, padding: "18px 26px", background: "rgba(8,10,16,0.62)", borderRadius: 14, fontFamily: FONT, color: "#fff7e6", minWidth: 330 }}>
    {h.rows.map(([k, v], j) => <div key={j} style={{ display: "flex", justifyContent: "space-between", gap: 30, fontSize: 30, lineHeight: 1.45 }}>
      <span style={{ opacity: 0.62, letterSpacing: 3 }}>{k}</span><span style={{ color: j === h!.rows.length - 1 ? "#ffd166" : "#fff7e6", opacity: flip }}>{v}</span></div>)}</div>;
};

const ChapterCard: React.FC<{ chapters: Film["chapters"]; f: number; fps: number }> = ({ chapters, f, fps }) => {
  const c = [...chapters].reverse().find((x) => x.a - 20 <= f); if (!c || !c.title) return null;
  const t = f - (c.a - 20), L = fps * 3.2;
  if (t > L) return null;
  const o = interpolate(t, [0, 10, L - 14, L], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", left: 90, top: 70, fontFamily: FONT, color: "#fff7e6", opacity: o, transform: `translateY(${(o - 1) * 20}px)`, textShadow: shadow }}>
    <div style={{ fontSize: 30, letterSpacing: 8, color: "#ffd166" }}>CHAPTER {c.n}</div>
    <div style={{ fontSize: 74, lineHeight: 1.05 }}>{c.title.toUpperCase()}</div></div>;
};

export const FilmComp: React.FC<Film> = (p) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  const vis = p.shots.map((s, i) => ({ s, i })).filter(({ s }) => f >= s.a && f < s.b + XF);
  return <AbsoluteFill style={{ background: "#0b0d12" }}>
    <style>{fontCss}</style>
    {vis.map(({ s, i }) => <Picture key={i} s={s} f={f} i={i} />)}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
    {vis.map(({ s, i }) => <Overlay key={"o" + i} s={s} f={f} fps={fps} series={p.series} />)}
    <Hud huds={p.huds} f={f} />
    <ChapterCard chapters={p.chapters} f={f} fps={fps} />
    <AbsoluteFill style={{ opacity: 0.06, mixBlendMode: "overlay", backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' seed='${f % 7}'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")` }} />
    <AbsoluteFill style={{ opacity: interpolate(f, [0, 12, p.frames - 30, p.frames], [1, 0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), background: "#000" }} />
  </AbsoluteFill>;
};
