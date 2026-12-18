"""ILLUSTRATED STORY format: topic -> stories/<slug>.json (second-person story, short chapters, a new painted picture every 3-5 s,
big on-picture numbers) + stories/<slug>_review.md.
Usage: python factory/write_story.py "What If You Invested $100 a Month From the Day You Were Born?" 15 "notes"
"""
import json, math, re, sys, pathlib
from llm import ask, ask_json

ROOT = pathlib.Path(__file__).resolve().parent.parent
CFG = json.loads((ROOT / "config.json").read_text())
topic, minutes = sys.argv[1], float(sys.argv[2] if len(sys.argv) > 2 else 3)
notes = sys.argv[3] if len(sys.argv) > 3 else ""
WPM = 160                      # measured: this voice reads ~160 words per minute after trimming
words = int(minutes * WPM)
n_ch = 1 if minutes < 1.5 else max(3, round(minutes * 2))     # one chapter ~ every 30 s
slug = re.sub(r"[^a-z0-9]+", "-", topic.lower()).strip("-")[:48] or "story"
HERO = CFG["hero"]

BIBLE = f"""You write for FOLLOW THE LEDGER, an English YouTube channel of illustrated money stories (16:9), in the "What if you..." story format.
The viewer IS the hero: tell it in second person ("You are born in 1960. Your parents..."), present tense, like a film. One hero, followed through time.
Truth is the brand: every number is real or exactly computed from the creator's notes; never invent statistics; label assumptions plainly once.
Make it gripping: cold open in the middle of a dramatic moment, then rewind; every chapter is ~30 s with ONE turn and ends on a hook (a question, a threat, a choice);
make the viewer FEEL the money (what it buys, what it would buy, the fear in a crash, the temptation to sell); concrete period details (prices, objects, news) of each era.
Tone: warm, cinematic, adult; tension and wonder; at most one dry line per minute. Short plain sentences (9-15 words).
Never say "did you know", "in this video", "let's dive in", "fascinating"; never ask for likes. End with the question "What would you have done?" or a sharper variant."""

SHOT_RULES = f"""PICTURES: the video is a sequence of painted film stills, a NEW picture every 3-5 seconds (~1 picture per 9-12 narration words).
Each scene = 1-2 narration sentences + 1-3 "shots". Every shot:
{{"img": "the picture, described as ONE cinematic film frame", "hero": true|false, "age": number (hero's age, only if hero),
  "move": "push|pull|pan_left|pan_right|rise", "ov": optional overlay (see below)}}
Picture rules: start each img with the shot type and VARY it constantly: extreme wide landscape / aerial city / wide room / medium / close-up face /
extreme close-up of hands or an object (a coin, a paper statement, a TV, a newspaper photo without readable text) / POV / crowd / silhouette / night exterior / symbolic image.
Never two similar pictures in a row; at least 60% of pictures are NOT the hero's face. Show the era: 1960s, 70s... cars, clothes, interiors, technology, weather, seasons.
Hero ("hero": true): {HERO}. Give the age; describe expression, pose, place and light. The hero is the only recurring character; other people are generic.
NO text, letters, numbers, logos or brand names inside the pictures (text is added on top by the overlays). No real people's faces.
OVERLAYS ("ov"), use on about one shot in three, always for the key numbers the narrator says:
 {{"type": "big", "text": "$11.3 MILLION", "sub": "optional short line"}}   - a huge number or 1-3 words
 {{"type": "counter", "to": 79200, "prefix": "$", "label": "YOU PUT IN"}}     - an animated counting number
 {{"type": "label", "text": "1974 - OIL CRISIS"}}                              - a small time/place tag
 {{"type": "drop", "text": "-37%"}}                                            - a red crash stamp
 {{"type": "chart", "to": 1999}}                                              - the portfolio line chart drawn up to that year (only if the notes give a yearly table)
Optional per scene: "hud": {{"AGE": "14", "YEAR": "1974", "PUT IN": "$18,000", "WORTH": "$19,831"}} - a small corner panel that stays until changed;
set it whenever age, year or the money changes (exact values from the notes)."""

outline = ask_json(BIBLE + "\nReturn JSON only.", f"""Outline a {minutes:g}-minute illustrated story video (~{words} narration words) about: {topic}
{('Creator notes (exact numbers to use): ' + notes) if notes else ''}
JSON: {{"title": "the video title, max 60 characters, What If You... style", "description": "YouTube description: 2 short paragraphs, chapter list with titles, then 'Assumptions:' and 'Sources:'",
"facts": [{{"claim": "...", "source": "where it comes from", "confidence": "high|medium|low"}}],
"acts": [{{"chapters": [chapter indexes], "music": "instrumental film-score prompt for this act: mood, instruments, tempo, no vocals"}}] (3 acts),
"chapters": [{{"title": "2-4 word chapter title", "beats": ["..."], "hook": "how it ends"}}]}}
Use exactly {n_ch} chapters.""", max_tokens=16000, search=True, need=("title", "chapters"))

facts_ok = [f for f in outline.get("facts", []) if f.get("confidence") != "low"]
chapters = outline["chapters"]
scenes = []
for i, ch in enumerate(chapters):
    budget = max(40, int(words / len(chapters)))
    part = ask_json(BIBLE + "\n" + SHOT_RULES + "\nReturn JSON only.", f"""Video: {outline['title']}
Creator notes (exact numbers): {notes[:9000]}
Facts you may use: {json.dumps(facts_ok)[:9000]}
Chapter {i+1}/{len(chapters)}: {json.dumps(ch)}
{'Start with the cold open.' if i == 0 else 'Continue straight from: ' + scenes[-1]['line']}
{'End with the closing question.' if i == len(chapters) - 1 else ''}
Write ~{budget} narration words. JSON: {{"scenes": [{{"line": "...", "shots": [...], "hud": {{...}} optional}}]}}""", max_tokens=16000, need=("scenes",))
    for s in part.get("scenes", []):
        if not isinstance(s, dict): continue
        s["line"] = (s.get("line") or s.get("narration") or s.get("text") or s.get("voice") or "").strip()
        if not s["line"]: continue
        s["chapter"] = i
        scenes.append(s)

check = ask(BIBLE, f"""Check this narration against the creator notes and the facts. List every sentence with a number or claim that does not match,
as markdown bullets "- scene N: problem -> fix". If all is fine say "No problems found."
Notes: {notes[:9000]}
Facts: {json.dumps(outline.get('facts', []))[:9000]}
Narration: {json.dumps([f"{i}: {s['line']}" for i, s in enumerate(scenes)])[:30000]}""", max_tokens=6000)
if "no problems found" not in check.lower():
    fixed = ask_json(BIBLE + "\nReturn JSON only.", f"""Apply these fixes. Return {{"lines": {{"<scene number>": "corrected narration"}},
"hud": {{"<scene number>": {{corrected hud}}}}, "ov": {{"<scene number>": [corrected overlay per shot, null to keep]}}}} only for scenes that change.
Fixes:\n{check}\nScenes: {json.dumps([{"n": i, "line": s["line"], "hud": s.get("hud"), "ov": [x.get("ov") for x in s.get("shots", [])]} for i, s in enumerate(scenes)])[:40000]}""", max_tokens=8000)
    for k, v in (fixed.get("lines") or {}).items():
        if str(k).isdigit() and int(k) < len(scenes) and v: scenes[int(k)]["line"] = v
    for k, v in (fixed.get("hud") or {}).items():
        if str(k).isdigit() and int(k) < len(scenes) and v: scenes[int(k)]["hud"] = v
    for k, v in (fixed.get("ov") or {}).items():
        if str(k).isdigit() and int(k) < len(scenes) and isinstance(v, list):
            for j, o in enumerate(v):
                if o and j < len(scenes[int(k)].get("shots", [])): scenes[int(k)]["shots"][j]["ov"] = o
    check += "\n\n**Fixes applied automatically before voicing.**"

story = {"format": "illustrated", "title": outline["title"], "topic": topic, "minutes": minutes, "description": outline.get("description", ""),
         "acts": outline.get("acts", []), "chapters": [c.get("title", "") for c in chapters], "notes": notes, "scenes": scenes}
out = ROOT / "stories"; out.mkdir(exist_ok=True)
(out / f"{slug}.json").write_text(json.dumps(story, indent=1, ensure_ascii=False))
nw = sum(len(s["line"].split()) for s in scenes); nshots = sum(len(s.get("shots", [])) for s in scenes)
(out / f"{slug}_review.md").write_text(f"# {outline['title']}\n\n{nw} words, ~{nw / WPM:.1f} min, {len(scenes)} scenes, {nshots} pictures\n\n## Fact check\n{check}\n\n## Facts\n" +
    "\n".join(f"- [{f.get('confidence')}] {f.get('claim')} — {f.get('source')}" for f in outline.get("facts", [])) +
    "\n\n## Narration\n" + "\n".join(f"{i}. [{chapters[s['chapter']].get('title','')}] {s['line']}" for i, s in enumerate(scenes)) +
    f"\n\n## Description\n{outline.get('description', '')}\n")
print(f"stories/{slug}.json")
