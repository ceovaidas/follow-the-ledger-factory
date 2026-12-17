"""stories/<slug>.json → job/ (voice per scene from ElevenLabs, timeline.json for the renderer, voice.wav, mix.wav, chunks.json).
Env: ELEVENLABS_API_KEY. Voice and model in config.json. Usage: python factory/build_job.py stories/x.json"""
import json, os, subprocess, sys, pathlib, requests, math
import sound

ROOT = pathlib.Path(__file__).resolve().parent.parent
story = json.loads(pathlib.Path(sys.argv[1]).read_text())
JOB = ROOT / "public" / "job"; JOB.mkdir(parents=True, exist_ok=True)
KEY = os.environ.get("ELEVENLABS_API_KEY", "").strip()
CFG = json.loads((ROOT / "config.json").read_text())
VOICE = story.get("voice_id") or CFG["voice_id"]
MODEL = CFG["eleven_model"]
if not KEY:
    raise SystemExit("Missing secret ELEVENLABS_API_KEY (GitHub → Settings → Secrets and variables → Actions)")
FPS = 30
lines = [s["line"] for s in story["scenes"]]


def dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]).decode())


wavs = []
for i, line in enumerate(lines):
    mp3 = JOB / f"v{i:04d}.mp3"
    if not mp3.exists():
        r = requests.post(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128",
                          headers={"xi-api-key": KEY, "content-type": "application/json"}, timeout=300,
                          json={"text": line, "model_id": MODEL, "previous_text": " ".join(lines[max(0, i - 2):i]) or None,
                                "next_text": lines[i + 1] if i + 1 < len(lines) else None,
                                "voice_settings": {"stability": 0.4, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": True}})
        if r.status_code != 200:
            raise SystemExit(f"ElevenLabs error {r.status_code}: {r.text[:400]}")
        mp3.write_bytes(r.content)
    wav = JOB / f"v{i:04d}.wav"
    # trim silence at both ends so the narration flows without pauses
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(mp3), "-af",
                    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse",
                    "-ar", "48000", "-ac", "1", str(wav)], check=True)
    wavs.append(wav)

SETS = {"ledger", "datacenter", "fab", "boardroom", "warehouse", "stage", "office"}
scenes, f = [], 0
signs = {}; cur_set = "ledger"
for i, (s, w) in enumerate(zip(story["scenes"], wavs)):
    n = max(45, math.ceil((dur(w) + 0.08) * FPS))
    if s.get("signs"):
        signs = {**signs, **s["signs"]}
    acts = s.get("actors") or [{"id": "host", "mark": "desk_back", "acting": "idle"}]
    shot = s.get("shot") or {"type": "wide"}
    if s.get("set") in SETS and s["set"] != cur_set:
        cur_set = s["set"]
    scenes.append({"start": f, "end": f + n, "set": cur_set, "shot": shot, "actors": acts, "signs": signs, "wav": w.name})
    f += n
tl = {"fps": FPS, "frames": f, "width": 1920, "height": 1080, "cast": story["cast"], "scenes": scenes, "title": story.get("title", "")}
(JOB / "timeline.json").write_text(json.dumps(tl))
sound.mix(tl, JOB)
chunks = max(1, min(20, math.ceil(f / 300)))
size = math.ceil(f / chunks)
(JOB / "chunks.json").write_text(json.dumps([{"i": k, "a": k * size, "b": min(f, (k + 1) * size) - 1} for k in range(chunks) if k * size < f]))
print(f"{len(scenes)} scenes, {f} frames ({f / FPS / 60:.1f} min), {chunks} render chunks")
