"""ILLUSTRATED STORY build: voice (ElevenLabs) + painted pictures (kie.ai nano-banana) + film score (ElevenLabs Music)
-> public/job/{timeline.json, img/*.jpg, mix.wav, chunks.json}.  Usage: python factory/build_story.py stories/<slug>.json
Every step is cached in public/job, so a re-run only redoes what is missing."""
import json, math, os, re, shutil, subprocess, sys, time, pathlib, wave
from concurrent.futures import ThreadPoolExecutor
import numpy as np, requests

ROOT = pathlib.Path(__file__).resolve().parent.parent
CFG = json.loads((ROOT / "config.json").read_text())
JOB = ROOT / "public" / "job"; (JOB / "img").mkdir(parents=True, exist_ok=True)
story = json.loads((ROOT / sys.argv[1]).read_text())
FPS, SR = 30, 48000
EL = os.environ.get("ELEVENLABS_API_KEY", "").strip()
KIE = os.environ.get("KIE_API_KEY", "").strip()
if not EL: raise SystemExit("Missing secret ELEVENLABS_API_KEY")
TOON = story.get("format") == "toon"
if not KIE and not TOON: raise SystemExit("Missing secret KIE_API_KEY (kie.ai) - needed for the pictures. GitHub -> Settings -> Secrets and variables -> Actions")
scenes = story["scenes"]


def dur(p): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]).decode())


def read_wav(p):
    with wave.open(str(p)) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        if w.getnchannels() == 2: x = x.reshape(-1, 2).mean(1)
    return x


# ---------------- 1. voice ----------------
lines = [s["line"] for s in scenes]
def tts(i):
    mp3, wav = JOB / f"v{i:04d}.mp3", JOB / f"v{i:04d}.wav"
    if not mp3.exists():
        for attempt in range(4):
            r = requests.post(f"https://api.elevenlabs.io/v1/text-to-speech/{CFG['voice_id']}?output_format=mp3_44100_128",
                              headers={"xi-api-key": EL, "content-type": "application/json"}, timeout=300,
                              json={"text": lines[i], "model_id": CFG["eleven_model"], "previous_text": " ".join(lines[max(0, i - 2):i]) or None,
                                    "next_text": lines[i + 1] if i + 1 < len(lines) else None,
                                    "voice_settings": {"stability": 0.42, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": True}})
            if r.status_code == 200: mp3.write_bytes(r.content); break
            if r.status_code in (429, 500, 502, 503): time.sleep(10 * (attempt + 1)); continue
            raise SystemExit(f"ElevenLabs error {r.status_code}: {r.text[:400]}")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(mp3), "-af",
                    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse",
                    "-ar", str(SR), "-ac", "1", str(wav)], check=True)
    return wav
with ThreadPoolExecutor(3) as ex: wavs = list(ex.map(tts, range(len(lines))))
print(f"voice: {len(wavs)} lines", flush=True)

# ---------------- 2. timing ----------------
GAP = 0.18  # breath between sentences; a longer one when a chapter changes
tl_shots, huds, chapters, f = [], [], [], 0
for i, (s, w) in enumerate(zip(scenes, wavs)):
    new_ch = i == 0 or s.get("chapter") != scenes[i - 1].get("chapter")
    if new_ch:
        f += 0 if i == 0 else 24
        chapters.append({"a": f, "n": s.get("chapter", 0) + 1, "title": (story.get("chapters") or [""] * 99)[s.get("chapter", 0)]})
    s["a"] = f
    n = max(48, math.ceil((dur(w) + GAP) * FPS))
    if s.get("hud"): huds.append({"a": f, "rows": [[k, str(v)] for k, v in s["hud"].items()]})
    shots = (s.get("pics") if TOON else s.get("shots")) or [{"img": "wide establishing shot", "move": "push", "card": s["line"][:60]}]
    if new_ch and i > 0: n += 0
    k = len(shots); size = n / k
    for j, sh in enumerate(shots):
        a = f + round(j * size); b = f + round((j + 1) * size)
        tl_shots.append({"a": a, "b": b, "move": sh.get("move", "push"), "ov": sh.get("ov"), "img": sh.get("img", ""), "hero": bool(sh.get("hero")), "age": sh.get("age"),
                         "svg": sh.get("svg"), "card": sh.get("card") if not sh.get("svg") else None})
    s["n"] = n
    f += n
# the first shot of a new chapter starts in the breath before it
for c in chapters[1:]:
    for sh in tl_shots:
        if sh["a"] == c["a"]: sh["a"] -= 24; break
total = f + 45
tl_shots[-1]["b"] = total
print(f"timing: {len(tl_shots)} pictures, {total / FPS / 60:.1f} min", flush=True)

# ---------------- 3. pictures (kie.ai) ----------------
KH = {"Authorization": f"Bearer {KIE}", "Content-Type": "application/json"}
def kie(model, inp, tries=3):
    for attempt in range(tries):
        try:
            r = requests.post("https://api.kie.ai/api/v1/jobs/createTask", headers=KH, json={"model": model, "input": inp}, timeout=60).json()
            if r.get("code") != 200: raise RuntimeError(f"create: {r}")
            tid = r["data"]["taskId"]; t0 = time.time()
            while time.time() - t0 < 300:
                time.sleep(4)
                d = requests.get("https://api.kie.ai/api/v1/jobs/recordInfo", headers=KH, params={"taskId": tid}, timeout=60).json().get("data") or {}
                if d.get("state") == "success": return json.loads(d["resultJson"])["resultUrls"][0]
                if d.get("state") == "fail": raise RuntimeError(f"fail: {d.get('failCode')} {d.get('failMsg')}")
            raise RuntimeError("timeout")
        except Exception as e:
            print(f"  kie retry {attempt + 1}: {str(e)[:200]}", flush=True)
            if "credit" in str(e).lower() or "balance" in str(e).lower(): raise SystemExit(f"kie.ai: not enough credits - {e}")
            time.sleep(8 * (attempt + 1))
    return None

def save_img(url, out):
    raw = out.with_suffix(".src")
    raw.write_bytes(requests.get(url, timeout=120).content)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-vf", "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080",
                    "-q:v", "3", str(out)], check=True)
    raw.unlink()

STYLE = CFG["style"]
hero_file = ROOT / "assets" / "hero.png"
repo = os.environ.get("GITHUB_REPOSITORY", "ceovaidas/follow-the-ledger-factory")
hero_url = None
if not TOON:
    repo = os.environ.get("GITHUB_REPOSITORY", "ceovaidas/follow-the-ledger-factory")
    if hero_file.exists():
        hero_url = f"https://raw.githubusercontent.com/{repo}/main/assets/hero.png"
    else:
        hero_url = kie(CFG["image_model"], {"prompt": f"{STYLE} Character design sheet of ONE original character: {CFG['hero']}, as a 30-year-old adult. "
                       "Three full-body views side by side (front, three-quarter, side) plus one close-up of the face, plain warm light-grey background, even soft light.",
                       "output_format": "png", "aspect_ratio": "16:9"})
        if not hero_url: raise SystemExit("could not create the hero design")
        hero_file.parent.mkdir(exist_ok=True); hero_file.write_bytes(requests.get(hero_url, timeout=120).content)
        print("hero design created: assets/hero.png", flush=True)

    def picture(k):
        sh = tl_shots[k]; out = JOB / "img" / f"p{k:04d}.jpg"; sh["src"] = f"job/img/{out.name}"
        if out.exists(): return True
        if sh["hero"]:
            p = (f"Use the character from the reference image as the hero (same face shape, hair, eyes, mole and the mustard-yellow item), "
                 f"shown at age {sh.get('age') or 'adult'}. Scene: {sh['img']}. {STYLE}")
            url = kie(CFG["image_edit_model"], {"prompt": p, "image_urls": [hero_url], "output_format": "png", "aspect_ratio": "16:9"})
        else:
            url = kie(CFG["image_model"], {"prompt": f"{sh['img']}. {STYLE}", "output_format": "png", "aspect_ratio": "16:9"})
        if not url: return False
        save_img(url, out); return True

    t0 = time.time()
    with ThreadPoolExecutor(8) as ex: ok = list(ex.map(picture, range(len(tl_shots))))
    for k, good in enumerate(ok):  # a picture that failed borrows its neighbour
        if not good:
            src = next((tl_shots[j]["src"] for j in list(range(k - 1, -1, -1)) + list(range(k + 1, len(tl_shots))) if ok[j]), None)
            if not src: raise SystemExit("no pictures could be made")
            tl_shots[k]["src"] = src
    print(f"pictures: {sum(ok)}/{len(ok)} in {(time.time() - t0) / 60:.1f} min", flush=True)

# ---------------- 4. music (ElevenLabs Music) ----------------
acts = story.get("acts") or [{"chapters": list(range(len(chapters))), "music": "cinematic orchestral film score, warm strings, piano, slow build"}]
ch_a = [c["a"] for c in chapters] + [total]
music = np.zeros(int(total / FPS * SR) + SR * 4, np.float32)
for ai, act in enumerate(acts):
    idx = [c for c in act.get("chapters", []) if isinstance(c, int) and c < len(chapters)] or [0]
    a, b = ch_a[min(idx)], ch_a[max(idx) + 1]
    if ai == len(acts) - 1: b = total
    if ai == 0: a = 0
    secs = (b - a) / FPS + 4
    mp3, wv = JOB / f"music{ai}.mp3", JOB / f"music{ai}.wav"
    if not mp3.exists():
        r = requests.post("https://api.elevenlabs.io/v1/music", headers={"xi-api-key": EL, "content-type": "application/json"}, timeout=900,
                          json={"prompt": act.get("music", "") + ". Instrumental film score for a narrated documentary, leaves room for a voice, no vocals, no sudden loud hits.",
                                "music_length_ms": int(min(600, max(10, secs)) * 1000), "force_instrumental": True, "model_id": CFG.get("music_model", "music_v1")})
        if r.status_code != 200:
            print(f"music act {ai} failed ({r.status_code}): {r.text[:300]}", flush=True); continue
        mp3.write_bytes(r.content)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(mp3), "-ar", str(SR), "-ac", "1", str(wv)], check=True)
    x = read_wav(wv)
    need = int(secs * SR)
    while len(x) < need: x = np.concatenate([x, x])  # loop if the track is shorter than the act
    x = x[:need]
    fade = np.ones(len(x), np.float32); fl = 3 * SR
    if ai > 0: fade[:fl] = np.linspace(0, 1, fl)
    fade[-fl:] = np.minimum(fade[-fl:], np.linspace(1, 0, fl))
    s0 = max(0, int(a / FPS * SR) - (2 * SR if ai else 0))
    seg = (x * fade)[: len(music) - s0]
    music[s0:s0 + len(seg)] += seg
print("music: done", flush=True)

# ---------------- 5. mix ----------------
voice = np.zeros_like(music)
for s, w in zip(scenes, wavs):
    x = read_wav(w); s0 = int(s["a"] / FPS * SR); voice[s0:s0 + len(x)] += x[: len(voice) - s0]
vr = np.sqrt(np.mean(voice[np.abs(voice) > 0.01] ** 2)) if np.any(voice) else 0.1
voice = voice / max(vr, 1e-4) * 0.2
mr = np.sqrt(np.mean(music[np.abs(music) > 0.005] ** 2)) if np.any(np.abs(music) > 0.005) else 1
music = music / max(mr, 1e-4) * 0.2
talk = np.convolve((np.abs(voice) > 0.02).astype(np.float32), np.ones(SR // 3, np.float32) / (SR // 3), "same")
gain = 0.55 - 0.25 * np.clip(talk * 2.5, 0, 1)            # music clearly present: ~-10 dB under the voice, ~-5 dB in the gaps
for c in chapters[1:]:                                     # music swells for a moment between chapters
    c0 = int(c["a"] / FPS * SR); gain[max(0, c0 - SR): c0] = np.maximum(gain[max(0, c0 - SR): c0], 0.7)
out = voice + music * gain
out = out[: int(total / FPS * SR)]
out = np.tanh(out * 1.15) / np.tanh(1.15)
fl = int(1.5 * SR); out[-fl:] *= np.linspace(1, 0, fl)
st = (np.stack([out, out], 1) * 32767).clip(-32767, 32767).astype(np.int16)
with wave.open(str(JOB / "mix.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())

# ---------------- 6. timeline + chunks ----------------
series = None
m = re.search(r"SERIES_JSON=(\[\[.*?\]\])", story.get("notes", ""), re.S)
if m:
    try: series = json.loads(m.group(1))
    except json.JSONDecodeError: series = None
if TOON:
    CAMS = [([960, 540, 1.0], [960, 540, 1.06]), ([960, 540, 1.06], [960, 540, 1.0]), ([930, 550, 1.01], [900, 560, 1.06]),
            ([990, 550, 1.01], [1020, 560, 1.06]), ([960, 570, 1.05], [960, 530, 1.02]), ([930, 540, 1.04], [990, 540, 1.04])]
    out_shots = []
    for k, sh in enumerate(tl_shots):
        c = CAMS[(k * 5 + 1) % len(CAMS)]
        x = {"a": sh["a"], "b": sh["b"], "cam": {"from": c[0], "to": c[1]}}
        if sh.get("svg"): x["svg"] = sh["svg"]
        else: x["card"] = sh.get("card") or ""
        out_shots.append(x)
    tl = {"fps": FPS, "frames": total, "width": 1920, "height": 1080, "title": story.get("title", ""), "shots": out_shots}
    (JOB / "comp.txt").write_text("Toon")
else:
    tl = {"fps": FPS, "frames": total, "width": 1920, "height": 1080, "title": story.get("title", ""),
          "shots": [{k: sh[k] for k in ("a", "b", "src", "move", "ov")} for sh in tl_shots], "huds": huds, "chapters": chapters, "series": series}
    (JOB / "comp.txt").write_text("Film")
(JOB / "timeline.json").write_text(json.dumps(tl))
# real chapter times + the YouTube text, for the release notes
ch_lines = "\n".join(f"{int(c['a'] / FPS // 60)}:{int(c['a'] / FPS % 60):02d} {c['title']}" for c in chapters if c.get("title"))
desc = re.sub(r"(?is)\n*CHAPTERS.*?(?=\n\s*\n(?:Assumptions|Sources)|\Z)", "", story.get("description", "")).strip()
(JOB / "notes.md").write_text(f"## {story.get('title', '')}\n\n{desc}\n\nCHAPTERS\n{ch_lines}\n")
chunks = max(1, min(20, math.ceil(total / (900 if TOON else 1200))))
size = math.ceil(total / chunks)
(JOB / "chunks.json").write_text(json.dumps([{"i": k, "a": k * size, "b": min(total, (k + 1) * size) - 1} for k in range(chunks) if k * size < total]))
print(f"{len(scenes)} scenes, {len(tl_shots)} pictures, {total} frames ({total / FPS / 60:.1f} min), {chunks} render chunks")
