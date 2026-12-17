// Cast library (own designs). One body plan; only the costume changes. The script picks a preset and may override colours.
import type { Style } from "./draw";
export const PRESETS: Record<string, Style> = {
  bookkeeper: { head: "square", tilt: -2, coat: "#7A4A2A", coat2: "#F1E6D0", pants: "#3b3340", shape: "barrel", hat: "visor", glasses: true, tie: "#2E8B57", buttons: "#000" },
  salesman: { head: "bean", tilt: -4, coat: "#B23A2E", coat2: "#F1E6D0", pants: "#3a3440", shape: "bell", hat: "bowler", hatColor: "#2a2220", mustache: true, bowtie: "#E2B23C", buttons: "#000" },
  investor: { head: "egg", tilt: 3, coat: "#2B3A78", coat2: "#F6F3EA", pants: "#1f2440", shape: "barrel", hat: "tophat", hatColor: "#1c1c22", monocle: true, tie: "#D6322A" },
  ceo: { head: "bean", tilt: 2, coat: "#3C3F46", coat2: "#F6F3EA", pants: "#2a2c31", shape: "barrel", hat: null, tie: "#E2B23C", buttons: "#000" },
  founder: { head: "egg", tilt: -3, coat: "#6A2F6E", coat2: "#F1E6D0", pants: "#2e2433", shape: "bell", hat: null, bowtie: "#E2B23C" },
  banker: { head: "square", tilt: 2, coat: "#1F2A24", coat2: "#F6F3EA", pants: "#15191a", shape: "bell", hat: "tophat", hatColor: "#111", tie: "#8a1d1d", monocle: false },
  prosecutor: { head: "egg", tilt: 0, coat: "#2E3440", coat2: "#F6F3EA", pants: "#22262e", shape: "barrel", hat: null, glasses: true, tie: "#4a6fa5" },
  agent: { head: "square", tilt: 0, coat: "#1d1f24", coat2: "#F6F3EA", pants: "#15161a", shape: "barrel", hat: "bowler", hatColor: "#111", tie: "#111", glasses: false },
  worker: { head: "bean", tilt: 4, coat: "#3E6FA8", pants: "#2b4a75", shape: "barrel", hat: null, buttons: "#000" },
  reporter: { head: "egg", tilt: -2, coat: "#C98A2E", coat2: "#F1E6D0", pants: "#4a3a2a", shape: "bell", hat: null, tie: "#2E3440" },
  farmer: { head: "bean", tilt: 3, coat: "#5f7f3a", coat2: "#e8d9b0", pants: "#3e4f8a", shape: "barrel", hat: "bowler", hatColor: "#7a5a34", mustache: true },
  victim: { head: "egg", tilt: -4, coat: "#8f9aa6", coat2: "#F1E6D0", pants: "#4a505a", shape: "barrel", hat: null },
};
export const PRESET_NAMES = Object.keys(PRESETS);
export type CastSpec = { preset?: string } & Partial<Style>;
export const styleFor = (c: CastSpec): Style => ({ ...(PRESETS[c.preset ?? ""] ?? PRESETS.victim), ...Object.fromEntries(Object.entries(c).filter(([k, v]) => k !== "preset" && v !== undefined)) } as Style);
