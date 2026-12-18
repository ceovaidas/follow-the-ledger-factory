// Round-headed cartoon person drawn in SVG (the channel's cast). Origin = between the feet; ~300 units tall at scale 1.
import React from "react";

export type CharSpec = {
  skin?: string; hair?: string; hairColor?: string; glasses?: string; outfit?: string; shirt?: string; tie?: string;
  pose?: string; face?: string; facing?: string; talk?: boolean; t: number; seed: number;
};

const INK = "#17171f";
const SKINS: Record<string, string> = { light: "#f6dcc0", tan: "#e5b88f", brown: "#b07a52", dark: "#6e4a33", pale: "#fbe9d8" };

export const Character: React.FC<CharSpec> = (c) => {
  const skin = SKINS[c.skin ?? "light"] ?? c.skin ?? SKINS.light;
  const outfit = c.outfit ?? "#2d3a52", hc = c.hairColor ?? "#2a1d16";
  const t = c.t, ph = c.seed * 1.7;
  const bob = Math.sin(t * 2.2 + ph) * 2.2;
  const blink = ((t * 30 + c.seed * 37) % 110) < 4;
  const talkOpen = c.talk && Math.sin(t * 15 + ph) > -0.1;
  const flip = c.facing === "left" ? -1 : 1;
  const pose = c.pose ?? "stand";
  // arms: shoulder points, then hand targets per pose
  const sh = { l: [-34, -150], r: [34, -150] };
  const sway = Math.sin(t * 1.8 + ph) * 4;
  const hands: Record<string, [number[], number[]]> = {
    stand: [[-48, -88 + sway * 0.3], [48, -88 - sway * 0.3]],
    point: [[-48, -88], [104, -178 + sway * 0.5]],
    hold: [[-30, -122], [30, -122]],
    shock: [[-80, -232 + sway], [80, -232 - sway]],
    think: [[-48, -88], [8, -196]],
    wave: [[-48, -88], [86, -230 + Math.sin(t * 8) * 18]],
    shrug: [[-82, -170], [82, -170]],
    sit: [[-40, -112], [40, -112]],
    walk: [[-46 + Math.sin(t * 6) * 16, -90], [46 - Math.sin(t * 6) * 16, -90]],
    present: [[-48, -88], [96, -126 + sway * 0.4]],
  };
  const [hl, hr] = hands[pose] ?? hands.stand;
  const walkK = pose === "walk" ? Math.sin(t * 6) * 22 : 0;
  const legs = pose === "sit"
    ? <><path d="M-18,-30 L-18,8 L-60,8 L-60,58" /><path d="M18,-30 L18,8 L-24,8 L-24,58" /></>
    : <><path d={`M-16,-34 L${-20 + walkK},0`} /><path d={`M16,-34 L${20 - walkK},0`} /></>;
  const face = c.face ?? "neutral";
  const eyeY = -228, eyeH = blink ? 1.5 : (face === "shock" ? 9 : 7);
  const mouth = talkOpen ? <ellipse cx={8} cy={-196} rx={9} ry={7} fill="#5a1d1d" />
    : face === "smile" || face === "happy" ? <path d="M-6,-200 Q8,-186 22,-200" fill="none" />
    : face === "shock" ? <ellipse cx={8} cy={-194} rx={8} ry={11} fill="#5a1d1d" />
    : face === "sad" ? <path d="M-4,-190 Q8,-200 20,-190" fill="none" />
    : face === "angry" ? <path d="M-4,-194 L20,-196" fill="none" />
    : face === "smug" ? <path d="M-2,-198 Q14,-192 22,-202" fill="none" />
    : <path d="M0,-196 L16,-196" fill="none" />;
  const brows = face === "angry" ? <><path d="M-14,-246 L4,-238" /><path d="M14,-238 L32,-246" /></>
    : face === "sad" || face === "worried" ? <><path d="M-14,-238 L4,-246" /><path d="M14,-246 L32,-238" /></>
    : face === "shock" ? <><path d="M-14,-252 L4,-254" /><path d="M14,-254 L32,-252" /></> : null;
  const hair = (() => {
    switch (c.hair) {
      case "short": return <path d="M-58,-222 Q-62,-290 0,-292 Q62,-290 58,-222 Q40,-262 0,-262 Q-40,-262 -58,-222Z" fill={hc} />;
      case "side": return <path d="M-60,-216 Q-64,-292 4,-294 Q66,-288 60,-226 L52,-246 Q10,-276 -20,-258 Q-46,-262 -60,-216Z" fill={hc} />;
      case "bun": return <><circle cx={0} cy={-300} r={24} fill={hc} /><path d="M-60,-210 Q-64,-292 0,-292 Q64,-292 60,-210 Q44,-262 0,-264 Q-44,-262 -60,-210Z" fill={hc} /></>;
      case "long": return <path d="M-62,-150 Q-72,-294 0,-294 Q72,-294 62,-150 L44,-150 Q50,-250 0,-262 Q-50,-250 -44,-150Z" fill={hc} />;
      case "gray": return <path d="M-62,-206 Q-74,-300 0,-298 Q74,-300 62,-206 Q58,-246 34,-262 Q0,-246 -34,-262 Q-58,-246 -62,-206Z" fill={c.hairColor ?? "#c9c9cf"} />;
      case "spiky": return <path d="M-58,-226 L-50,-286 L-26,-268 L-10,-300 L10,-270 L30,-298 L40,-266 L62,-282 L58,-226 Q30,-256 0,-258 Q-30,-256 -58,-226Z" fill={hc} />;
      case "cap": return <><path d="M-60,-238 Q-60,-296 0,-296 Q60,-296 60,-238Z" fill={c.hairColor ?? "#a33a2a"} /><path d="M10,-242 L96,-236 L92,-226 L10,-230Z" fill={c.hairColor ?? "#a33a2a"} /></>;
      case "hardhat": return <><path d="M-62,-236 Q-62,-304 0,-304 Q62,-304 62,-236Z" fill="#f2c230" /><rect x={-76} y={-242} width={152} height={12} rx={5} fill="#f2c230" /></>;
      default: return null;
    }
  })();
  const glasses = c.glasses === "round" ? <g fill="none" strokeWidth={4}><circle cx={-4} cy={eyeY} r={15} /><circle cx={34} cy={eyeY} r={15} /><path d="M11,-228 L19,-228" /></g>
    : c.glasses === "sun" ? <g><rect x={-22} y={-240} width={34} height={22} rx={8} fill={INK} /><rect x={18} y={-240} width={34} height={22} rx={8} fill={INK} /><path d="M12,-232 L18,-232" /></g> : null;
  return (
    <g transform={`scale(${flip},1) translate(0,${bob * 0.4})`} stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
      <g fill="none" strokeWidth={6}>{legs}</g>
      <g transform={`translate(0,${bob})`}>
        <path d={`M-40,-160 Q-48,-40 -36,-30 L36,-30 Q48,-40 40,-160 Q0,-178 -40,-160Z`} fill={outfit} />
        {c.shirt && <path d="M-14,-166 L0,-128 L14,-166Z" fill={c.shirt} />}
        {c.tie && <path d="M-5,-150 L5,-150 L8,-104 L0,-94 L-8,-104Z" fill={c.tie} />}
        <g fill="none" strokeWidth={6}>
          <path d={`M${sh.l[0]},${sh.l[1]} Q${(sh.l[0] + hl[0]) / 2 - 8},${(sh.l[1] + hl[1]) / 2} ${hl[0]},${hl[1]}`} />
          <path d={`M${sh.r[0]},${sh.r[1]} Q${(sh.r[0] + hr[0]) / 2 + 8},${(sh.r[1] + hr[1]) / 2} ${hr[0]},${hr[1]}`} />
        </g>
        <circle cx={hl[0]} cy={hl[1]} r={9} fill={skin} /><circle cx={hr[0]} cy={hr[1]} r={9} fill={skin} />
        <g transform={`rotate(${Math.sin(t * 1.3 + ph) * 2} 0 -220)`}>
          <circle cx={0} cy={-222} r={62} fill={skin} />
          {hair}
          <ellipse cx={-4} cy={eyeY} rx={5.5} ry={eyeH} fill={INK} stroke="none" />
          <ellipse cx={34} cy={eyeY} rx={5.5} ry={eyeH} fill={INK} stroke="none" />
          {glasses}
          <g fill="none" strokeWidth={4}>{brows}</g>
          <g strokeWidth={4}>{mouth}</g>
          {(face === "happy" || face === "smile") && <><circle cx={-22} cy={-204} r={7} fill="#f2a08f" stroke="none" opacity={0.5} /><circle cx={50} cy={-204} r={7} fill="#f2a08f" stroke="none" opacity={0.5} /></>}
        </g>
      </g>
    </g>
  );
};
