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
  tech_billionaire: { head: "bean", tilt: 2, coat: "#1b1c20", pants: "#22242a", shape: "barrel", hat: null, hair: "side", hairColor: "#3a2a20" },
  engineer: { head: "square", tilt: -3, coat: "#3E6FA8", pants: "#2b3a55", shape: "barrel", hat: "hardhat", vest: "#ff7a1a" },
  scientist: { head: "egg", tilt: 2, coat: "#f4f4f2", coat2: "#3a6ea5", pants: "#3a3f48", shape: "bell", hat: null, glasses: true, hair: "curly", hairColor: "#5a3a24" },
  cleanroom: { head: "egg", tilt: 0, coat: "#f2f3f5", pants: "#e6e8ec", shape: "barrel", hat: "hood", hatColor: "#f2f3f5", mask: true },
  executive: { head: "egg", tilt: -2, coat: "#7a2236", coat2: "#f3efe8", pants: "#2a2430", shape: "bell", hat: null, hair: "bun", hairColor: "#1e1612" },
  analyst: { head: "square", tilt: 3, coat: "#4a5a6a", coat2: "#f3efe8", pants: "#2c333b", shape: "barrel", hat: null, glasses: true, hair: "short", hairColor: "#2a1d16", tie: "#c9a23c" },
  trader: { head: "bean", tilt: -3, coat: "#f3efe8", pants: "#2a2c31", shape: "barrel", hat: null, hair: "swoop", hairColor: "#b0832c", vest: "#2a3a5a" },
  official: { head: "square", tilt: 0, coat: "#3b3f46", coat2: "#f3efe8", pants: "#2a2c31", shape: "bell", hat: null, hair: "short", hairColor: "#9a9aa2", tie: "#8a1d1d", glasses: true },
  investor_young: { head: "egg", tilt: 4, coat: "#1f4a3a", coat2: "#f3efe8", pants: "#23262c", shape: "barrel", hat: "cap", hatColor: "#111", beard: true, hairColor: "#3a2a20" },
  resident: { head: "bean", tilt: -2, coat: "#8a5a2a", pants: "#3e4f8a", shape: "barrel", hat: "cap", hatColor: "#a33a2a", beard: true, hairColor: "#5a4a40" },
  victim: { head: "egg", tilt: -4, coat: "#8f9aa6", coat2: "#F1E6D0", pants: "#4a505a", shape: "barrel", hat: null },
};
export const PRESET_NAMES = Object.keys(PRESETS);
export type CastSpec = { preset?: string } & Partial<Style>;
export const styleFor = (c: CastSpec): Style => ({ ...(PRESETS[c.preset ?? ""] ?? PRESETS.victim), ...Object.fromEntries(Object.entries(c).filter(([k, v]) => k !== "preset" && v !== undefined)) } as Style);
