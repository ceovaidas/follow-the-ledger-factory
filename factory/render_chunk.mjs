// Render one chunk of the film (frames a..b) to out/chunk_<i>.mp4, then repair "mosaic" frames.
// Software WebGL (swangle) sometimes returns a tiled screenshot; those frames are found and re-rendered as stills.
import { bundle } from "@remotion/bundler";
import { renderFrames, renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const i = Number(process.argv[2]);
const chunks = JSON.parse(fs.readFileSync("public/job/chunks.json", "utf8"));
const { a, b } = chunks.find((c) => c.i === i);
const inputProps = JSON.parse(fs.readFileSync("public/job/timeline.json", "utf8"));
const CHROME = process.env.CHROME || "/usr/bin/google-chrome";
const opts = { gl: "swangle" };
const dir = path.resolve(`out/frames_${i}`); fs.mkdirSync(dir, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.tsx") });
const browser = await openBrowser("chrome", { browserExecutable: CHROME, chromiumOptions: opts });
const composition = await selectComposition({ serveUrl, id: "Story", inputProps, puppeteerInstance: browser, chromiumOptions: opts, browserExecutable: CHROME });
const t0 = Date.now();
await renderFrames({ serveUrl, composition, inputProps, frameRange: [a, b], outputDir: dir, imageFormat: "jpeg", jpegQuality: 92, puppeteerInstance: browser,
  chromiumOptions: opts, concurrency: Number(process.env.CONCURRENCY || 4), timeoutInMilliseconds: 300000,
  imageSequencePattern: "f[frame].[ext]",
  onFrameUpdate: (n) => { if (n % 60 === 0) console.log(`chunk ${i}: ${n}/${b - a + 1} frames, ${((Date.now() - t0) / 1000).toFixed(0)} s`); } });

// renderFrames zero-pads the frame number: normalise to f<frame>.jpeg so the repair pass overwrites the same file
for (const x of fs.readdirSync(dir)) { const m = x.match(/^f(\d+)\.jpeg$/); if (m && x !== `f${parseInt(m[1])}.jpeg`) fs.renameSync(path.join(dir, x), path.join(dir, `f${parseInt(m[1])}.jpeg`)); }
const bad = JSON.parse(execFileSync("python3", ["factory/find_mosaic.py", dir]).toString());
console.log(`chunk ${i}: ${bad.length} mosaic frames to repair`);
for (let pass = 0; pass < 3 && bad.length; pass++) {
  for (const f of bad) {
    await renderStill({ serveUrl, composition, inputProps, frame: f, output: path.join(dir, `f${f}.jpeg`), imageFormat: "jpeg", jpegQuality: 92, puppeteerInstance: browser, chromiumOptions: opts, timeoutInMilliseconds: 300000 });
  }
  bad.splice(0, bad.length, ...JSON.parse(execFileSync("python3", ["factory/find_mosaic.py", dir]).toString()));
}
await browser.close({ silent: true });
// frame files are named f<absolute frame>.jpeg; make a gap-free sequence for ffmpeg
const files = fs.readdirSync(dir).filter((x) => x.endsWith(".jpeg")).sort((x, y) => parseInt(x.slice(1)) - parseInt(y.slice(1)));
fs.writeFileSync(path.join(dir, "list.txt"), files.map((x) => `file '${path.join(dir, x)}'\nduration ${1 / 30}`).join("\n") + "\n");
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", path.join(dir, "list.txt"), "-r", "30", "-frames:v", String(b - a + 1), "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", `out/chunk_${String(i).padStart(2, "0")}.mp4`]);
console.log(`chunk ${i} done: frames ${a}-${b} in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
