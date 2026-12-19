"""TOON format (2D cartoon money story, every picture drawn as SVG code by Claude):
topic -> stories/<slug>.json + stories/<slug>_review.md.  Usage: python factory/write_toon.py "<topic>" 15 "<notes>"
"""
import json, re, sys, pathlib, xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from llm import ask, ask_json

ROOT = pathlib.Path(__file__).resolve().parent.parent
topic, minutes = sys.argv[1], float(sys.argv[2] if len(sys.argv) > 2 else 3)
notes = sys.argv[3] if len(sys.argv) > 3 else ""
WPM = 155   # asks for 155 words per minute; the writer delivers ~10% fewer, and the finished video runs ~141 words per minute
words = int(minutes * WPM)
n_ch = 1 if minutes < 1.5 else max(3, round(minutes * 1.3))
slug = re.sub(r"[^a-z0-9]+", "-", topic.lower()).strip("-")[:48] or "story"
STYLE = (ROOT / "factory" / "toon_style.md").read_text()
# progress is saved after every step, so a run that stops (no credits, a crash) resumes here without paying twice
STATE = ROOT / "stories" / f"{slug}.state.json"; STATE.parent.mkdir(exist_ok=True)
st = json.loads(STATE.read_text()) if STATE.exists() else {}
def save(): STATE.write_text(json.dumps(st, ensure_ascii=False))
if st: print(f"resuming saved progress: {', '.join(k for k in st)}", flush=True)

BIBLE = """You write for FOLLOW THE LEDGER, an English YouTube channel of animated money stories (16:9): dark, cinematic 2D cartoon documentaries.
Truth is the brand: every number is real or exactly computed from the creator's notes; never invent statistics; allegations stay allegations; state assumptions plainly once.
Make it gripping: cold open in the middle of the most dramatic moment, then rewind; open loops; every chapter has one turn and ends on a hook;
make the viewer FEEL the money (what it buys, fear, temptation); concrete period details; at most one dry line per minute; a quotable closer.
If the topic is a "What if you..." scenario, tell it in second person, present tense, following one hero through time.
Never say "did you know", "in this video", "let's dive in", "fascinating"; never ask for likes. Short plain sentences (9-15 words)."""

outline = st.get("outline") or ask_json(BIBLE + "\nReturn JSON only.", f"""Outline a {minutes:g}-minute video (~{words} narration words) about: {topic}
{('Creator notes (exact numbers to use): ' + notes) if notes else ''}
JSON: {{"title": "max 60 characters", "description": "YouTube description: 2 short paragraphs, chapter list, 'Assumptions:' if any, 'Sources:'",
"facts": [{{"claim": "...", "source": "...", "confidence": "high|medium|low"}}],
"cast": [{{"id": "hero", "who": "...", "skin": "light|tan|brown|dark|pale", "hair": "short|side|bun|long|gray|spiky|cap|hardhat|none", "hair_color": "#hex",
          "outfit": "#hex (a strong recognisable colour for the hero)", "shirt": "#hex or null", "tie": "#hex or null", "glasses": "round|sun|none", "aging": "how the look changes with age, if it does"}}] (2-6 people),
"acts": [{{"chapters": [chapter indexes], "music": "instrumental film-score prompt: mood, instruments, tempo, no vocals"}}] (3 acts),
"chapters": [{{"title": "2-4 words", "beats": ["..."], "hook": "how it ends"}}]}}
Use exactly {n_ch} chapters.""", max_tokens=16000, search=True, need=("title", "chapters"))
st["outline"] = outline; save()

facts_ok = [f for f in outline.get("facts", []) if f.get("confidence") != "low"]
cast = outline.get("cast", [])
PIC_RULES = """Each scene = 1-2 narration sentences + "pics": one picture per 8-11 narration words (so a new picture every ~3 seconds).
A pic is {"brief": "exactly what the picture shows: setting, the visual metaphor, who is where doing what (cast ids), the in-world labels and numbers, what animates"}
or, at most once every ~45 seconds, {"card": "4-8 words"} - a black frame where the narrator's key words appear (only for a punchline).
Think like the best animated explainer: turn every sentence into a concrete, surprising VISUAL METAPHOR (a balance scale, a race, a staircase of coins,
a vault, a padlock, a cliff edge, a rocket, a pie with a slice gone, a ladder, a file cabinet, a newspaper, a top-down desk with hands and money, a city at night...).
Vary the kind of shot every time (wide exterior / interior with people / top-down desk / close-up object / metaphor / physical chart / map / symbolic dark frame).
Optional per scene: none. Keep cast ids stable."""

scenes = st.get("scenes", [])
for i, ch in enumerate(outline["chapters"]):
    if i < st.get("chapters_done", 0): continue
    budget = max(40, int(words / len(outline["chapters"])))
    part = ask_json(BIBLE + "\n" + PIC_RULES + "\nReturn JSON only.", f"""Video: {outline['title']}
Creator notes (exact numbers): {notes[:9000]}
Facts you may use: {json.dumps(facts_ok)[:9000]}
Cast: {json.dumps(cast)}
Chapter {i+1}/{len(outline['chapters'])}: {json.dumps(ch)}
{'Start with the cold open.' if i == 0 else 'Continue straight from: ' + scenes[-1]['line']}
{'End with the closer.' if i == len(outline['chapters']) - 1 else ''}
Write ~{budget} narration words. JSON: {{"scenes": [{{"line": "...", "pics": [...]}}]}}""", max_tokens=16000, need=("scenes",))
    for s in part.get("scenes", []):
        if not isinstance(s, dict): continue
        s["line"] = (s.get("line") or s.get("narration") or s.get("text") or s.get("voice") or "").strip()
        if not s["line"]: continue
        s["chapter"] = i; scenes.append(s)
    st["scenes"] = scenes; st["chapters_done"] = i + 1; save()

check = st.get("check")
if check is None:
  check = ask(BIBLE, f"""Check this narration against the creator notes and the facts. List every sentence with a number or claim that does not match or is unsupported,
as markdown bullets "- scene N: problem -> fix". If all is fine say "No problems found."
Notes: {notes[:9000]}
Facts: {json.dumps(outline.get('facts', []))[:9000]}
Narration: {json.dumps([f"{i}: {s['line']}" for i, s in enumerate(scenes)])[:30000]}""", max_tokens=6000)
  if "no problems found" not in check.lower():
      fixed = ask_json(BIBLE + "\nReturn JSON only.", f"""Apply these fixes. Return {{"lines": {{"<scene number>": "corrected narration"}},
  "briefs": {{"<scene number>": ["corrected brief per pic, null to keep"]}}}} only for scenes that change. Fixes:\n{check}
  Scenes: {json.dumps([{"n": i, "line": s["line"], "pics": s.get("pics")} for i, s in enumerate(scenes)])[:45000]}""", max_tokens=10000)
      for k, v in (fixed.get("lines") or {}).items():
          if str(k).isdigit() and int(k) < len(scenes) and v: scenes[int(k)]["line"] = v
      for k, v in (fixed.get("briefs") or {}).items():
          if str(k).isdigit() and int(k) < len(scenes) and isinstance(v, list):
              for j, b in enumerate(v):
                  if b and j < len(scenes[int(k)].get("pics", [])) and "brief" in scenes[int(k)]["pics"][j]: scenes[int(k)]["pics"][j]["brief"] = b
      check += "\n\n**Fixes applied automatically before voicing.**"
  st["check"] = check; st["scenes"] = scenes; save()

# ---------------- draw every picture as SVG ----------------
pics = [(si, pi, p) for si, s in enumerate(scenes) for pi, p in enumerate(s.get("pics") or []) if p.get("brief")]
DRAW_SYS = STYLE + "\nTHE CAST (use exactly these looks via data-char):\n" + json.dumps(cast, indent=0) + \
    "\nYou are a master illustrator who draws in SVG code. Return each picture as: a line '=== PIC <n> ===' then the complete <svg>...</svg>. Nothing else."

def valid(svg: str) -> bool:
    if not svg or "<image" in svg or "<script" in svg or "foreignObject" in svg: return False
    try:
        r = ET.fromstring(svg); return r.tag.endswith("svg")
    except ET.ParseError:
        return False

def draw(batch):
    req = "\n\n".join(f"PIC {k}: narration: \"{scenes[si]['line']}\"\nbrief: {p['brief']}" for k, (si, pi, p) in batch)
    txt = ask(DRAW_SYS, f"Video: {outline['title']}. Draw these {len(batch)} pictures.\n\n{req}", max_tokens=24000)
    out = {}
    for m in re.finditer(r"===\s*PIC\s*(\d+)\s*===\s*(.*?)(?====\s*PIC|\Z)", txt, re.S):
        sv = re.search(r"<svg.*?</svg>", m.group(2), re.S)
        if sv: out[int(m.group(1))] = sv.group(0)
    return out

idx = list(enumerate(pics)); batches = [idx[i:i + 4] for i in range(0, len(idx), 4)]
import threading
results = {int(k): v for k, v in (st.get("svgs") or {}).items()}
lock = threading.Lock()
def draw_and_keep(batch):
    r = draw(batch)
    with lock:
        results.update(r); st["svgs"] = results; save()
    return r
left = [(k, x) for k, x in idx if not valid(results.get(k, ""))]
todo = [left[i:i + 4] for i in range(0, len(left), 4)]
print(f"pictures: {len(idx)} total, {len(idx) - len(left)} already drawn", flush=True)
with ThreadPoolExecutor(6) as ex:
    list(ex.map(draw_and_keep, todo))
bad = [(k, x) for k, x in idx if not valid(results.get(k, ""))]
if bad:  # one more try for broken drawings, one picture per call
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(lambda b: draw_and_keep([b]), bad))
nbad = 0
for k, (si, pi, p) in idx:
    if valid(results.get(k, "")): p["svg"] = results[k]
    else: p["card"] = " ".join(scenes[si]["line"].split()[:8]); nbad += 1

story = {"format": "toon", "title": outline["title"], "topic": topic, "minutes": minutes, "description": outline.get("description", ""),
         "acts": outline.get("acts", []), "chapters": [c.get("title", "") for c in outline["chapters"]], "cast": cast, "notes": notes, "scenes": scenes}
out = ROOT / "stories"; out.mkdir(exist_ok=True)
(out / f"{slug}.json").write_text(json.dumps(story, ensure_ascii=False))
nw = sum(len(s["line"].split()) for s in scenes)
(out / f"{slug}_review.md").write_text(f"# {outline['title']}\n\n{nw} words, ~{nw / WPM:.1f} min, {len(scenes)} scenes, {len(pics)} pictures ({nbad} fell back to text cards)\n\n## Fact check\n{check}\n\n## Facts\n" +
    "\n".join(f"- [{f.get('confidence')}] {f.get('claim')} — {f.get('source')}" for f in outline.get("facts", [])) +
    "\n\n## Narration\n" + "\n".join(f"{i}. {s['line']}" for i, s in enumerate(scenes)) + f"\n\n## Description\n{outline.get('description', '')}\n")
print(f"stories/{slug}.json")
