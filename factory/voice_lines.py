"""Voice a dialogue: lines.json [{"voice": id, "text": "...", "fallback": id}] -> out/voice/line_NN.mp3 + line_NN.json (character timings)."""
import base64, json, os, sys, time, pathlib, requests
EL = os.environ["ELEVENLABS_API_KEY"].strip()
lines = json.loads(pathlib.Path(sys.argv[1]).read_text())
out = pathlib.Path("out/voice"); out.mkdir(parents=True, exist_ok=True)
for i, ln in enumerate(lines):
    for vid in [ln["voice"], ln.get("fallback")]:
        if not vid: continue
        r = requests.post(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps", headers={"xi-api-key": EL},
                          json={"text": ln["text"], "model_id": ln.get("model", "eleven_multilingual_v2"),
                                "previous_text": lines[i - 1]["text"] if i else None,
                                "voice_settings": {"stability": ln.get("stability", 0.35), "similarity_boost": 0.8, "style": ln.get("style", 0.55), "use_speaker_boost": True}}, timeout=300)
        if r.status_code == 200:
            d = r.json(); (out / f"line_{i:02d}.mp3").write_bytes(base64.b64decode(d["audio_base64"]))
            (out / f"line_{i:02d}.json").write_text(json.dumps({"voice": vid, "text": ln["text"], "alignment": d.get("normalized_alignment") or d.get("alignment")}))
            print(f"line {i}: ok ({vid})"); break
        print(f"line {i}: voice {vid} failed {r.status_code} {r.text[:200]}")
        time.sleep(2)
    else:
        raise SystemExit(f"line {i} could not be voiced")
