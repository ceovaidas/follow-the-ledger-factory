// Render one chunk of the film (frames a..b) to out/chunk_<i>.mp4.
// Several tabs in one software-WebGL browser produce "mosaic" frames, so the chunk is split over PARTS separate
// browser processes, each rendering one frame at a time. Any mosaic frame that still slips through is re-rendered.
import { bundle } from "@remotion/bundler";
import { renderFrames, renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import { execFileSync, fork } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const CHROME = process.env.CHROME || "/usr/bin/google-chrome";
const opts = { gl: process.env.GL || "swangle" };
const inputProps = JSON.parse(fs.readFileSync("public/job/timeline.json", "utf8"));

async function open(serveUrl) {
  const browser = await openBrowser("chrome", { browserExecutable: CHROME, chromiumOptions: opts });
  const composition = await selectComposition({ serveUrl, id: process.env.COMP || "Story", inputProps, puppeteerInstance: browser, chromiumOptions: opts, browserExecutable: CHROME });
  return { browser, composition };
}

if (process.env.ROLE === "worker") {
  // ---- worker: render frames [A, B] into DIR with a browser of its own ----
  const [A, B] = [Number(process.env.A), Number(process.env.B)], serveUrl = process.env.SERVE, dir = process.env.DIR;
  const { browser, composition } = await open(serveUrl);
  const t0 = Date.now();
  await renderFrames({ serveUrl, composition, inputProps, frameRange: [A, B], outputDir: dir, imageFormat: "jpeg", jpegQuality: 92, puppeteerInstance: browser,
    chromiumOptions: opts, concurrency: 1, timeoutInMilliseconds: 300000, imageSequencePattern: "f[frame].[ext]",
    onFrameUpdate: (n) => { if (n % 30 === 0) console.log(`  part ${A}-${B}: ${n}/${B - A + 1} frames, ${((Date.now() - t0) / 1000).toFixed(0)} s`); } });
  await browser.close({ silent: true });
  process.exit(0);
}

// ---- main ----
const i = Number(process.argv[2]);
const chunks = JSON.parse(fs.readFileSync("public/job/chunks.json", "utf8"));
const { a, b } = chunks.find((c) => c.i === i);
const PARTS = Math.max(1, Math.min(Number(process.env.PARTS || 4), b - a + 1));
const dir = path.resolve(`out/frames_${i}`); fs.mkdirSync(dir, { recursive: true });
const t0 = Date.now();
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.tsx") });
const size = Math.ceil((b - a + 1) / PARTS), me = fileURLToPath(import.meta.url);
await Promise.all(Array.from({ length: PARTS }, (_, k) => new Promise((res, rej) => {
  const A = a + k * size, B = Math.min(b, A + size - 1);
  if (A > B) return res();
  const p = fork(me, [], { env: { ...process.env, ROLE: "worker", A: String(A), B: String(B), SERVE: serveUrl, DIR: dir } });
  p.on("exit", (code) => (code === 0 ? res() : rej(new Error(`worker ${A}-${B} failed (${code})`))));
})));
console.log(`chunk ${i}: frames ${a}-${b} rendered in ${((Date.now() - t0) / 60000).toFixed(1)} min`);

// renderFrames zero-pads the frame number: normalise to f<frame>.jpeg so repairs overwrite the same file
for (const x of fs.readdirSync(dir)) { const m = x.match(/^f(\d+)\.jpeg$/); if (m && x !== `f${parseInt(m[1])}.jpeg`) fs.renameSync(path.join(dir, x), path.join(dir, `f${parseInt(m[1])}.jpeg`)); }
let bad = process.env.COMP && process.env.COMP !== "Story" ? [] : JSON.parse(execFileSync("python3", ["factory/find_mosaic.py", dir]).toString());
console.log(`chunk ${i}: ${bad.length} mosaic frames to repair`);
if (bad.length) {
  const { browser, composition } = await open(serveUrl);
  for (let pass = 0; pass < 2 && bad.length; pass++) {
    for (const f of bad) await renderStill({ serveUrl, composition, inputProps, frame: f, output: path.join(dir, `f${f}.jpeg`), imageFormat: "jpeg", jpegQuality: 92, puppeteerInstance: browser, chromiumOptions: opts, timeoutInMilliseconds: 300000 });
    bad = JSON.parse(execFileSync("python3", ["factory/find_mosaic.py", dir]).toString());
  }
  await browser.close({ silent: true });
}
const files = fs.readdirSync(dir).filter((x) => x.endsWith(".jpeg")).sort((x, y) => parseInt(x.slice(1)) - parseInt(y.slice(1)));
fs.writeFileSync(path.join(dir, "list.txt"), files.map((x) => `file '${path.join(dir, x)}'\nduration ${1 / 30}`).join("\n") + "\n");
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", path.join(dir, "list.txt"), "-r", "30", "-frames:v", String(b - a + 1), "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", `out/chunk_${String(i).padStart(2, "0")}.mp4`]);
console.log(`chunk ${i} done in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
