"""Topic → stories/<slug>.json (narration + shots + acting + in-world signs) and stories/<slug>_review.md.
Usage: python factory/write_script.py "Uncle Nearest whiskey fraud" 3"""
import json, re, sys, pathlib
from llm import ask, ask_json

ROOT = pathlib.Path(__file__).resolve().parent.parent
topic, minutes = sys.argv[1], float(sys.argv[2] if len(sys.argv) > 2 else 3)
notes = sys.argv[3] if len(sys.argv) > 3 else ""
WPM = 215
words = int(minutes * WPM)
slug = re.sub(r"[^a-z0-9]+", "-", topic.lower()).strip("-")[:48] or "story"

BIBLE = """You write for FOLLOW THE LEDGER, an English YouTube channel of animated finance true-crime and money stories (16:9).
Truth is the brand: only verifiable facts; legal matters as allegations ("prosecutors allege", "according to the indictment") unless there is a conviction;
never invent numbers; if unsure, leave it out. Make it gripping: cold open hook with one strangely specific detail, open loops,
"follow the money" (every chapter ends on where the money went), relatable numbers, at most one dry, understated line per minute (never silly), a quotable closer.
Tone: serious investigative documentary for adults, like a premium true-crime channel. Calm authority, tension, no cartoon humour.
Narrator voice: young American male, warm, fast (200-230 wpm), almost no pauses. Never say "did you know", "in this video", "let's dive in", "fascinating",
never ask for likes. Short plain sentences (11-17 words average)."""

outline = ask_json(BIBLE + "\nReturn JSON only.", f"""Research and outline a {minutes:g}-minute video (~{words} narration words) about: {topic}
{('Extra notes from the creator: ' + notes) if notes else ''}
JSON: {{"title": "4-7 word title, object + tension", "description": "YouTube description, 3 short paragraphs + sources list",
"facts": [{{"claim": "...", "source": "publication/court doc + date", "confidence": "high|medium|low"}}],
"hooks": ["three hook lines under 20 words"], "chapters": [{{"name": "...", "beats": ["..."], "money": "where the money went"}}]}}
Use {1 if minutes < 1 else max(3, int(minutes * 1.2))} chapter(s). Mark anything you are not sure of as low confidence.""", max_tokens=16000, search=True, need=("title", "chapters"))

facts_ok = [f for f in outline.get("facts", []) if f.get("confidence") != "low"]
SCENE_RULES = f"""Turn narration into SCENES for a 3D cartoon film with SEVEN locations ("set"):
- ledger: the channel's old counting room (wood desk, chalkboard, banner) - use for money math, intro and outro
- datacenter: long cold hall of server racks with blue light, big status screen - compute, GPUs, training runs
- fab: white chip-factory cleanroom with yellow light, lithography machines, wafers - making chips
- boardroom: night skyline, long table, big TV - deals, acquisitions, valuations, investors
- warehouse: steel hall, GPU crates, gas turbines, power cables - construction, power, logistics, speed of building
- stage: keynote stage with giant LED wall, audience - announcements, promises, hype
- office: open-plan social media HQ with monitors - users, posts, data, the social network
Every set has the same marks: banner (sign high on the back wall), board (big screen or whiteboard), desk_front, desk_back (behind the work table with a paper), center, left, right, front, back, door, safe, window.
THE PICTURE MUST NEVER STAY IN ONE PLACE: change "set" at least every 4-6 scenes (about every 30-50 s), pick the set that matches what the narration is about, use all 7 sets across the video, never the same set for more than 6 scenes in a row.
Each scene = 1-2 sentences of narration (5-12 s). JSON scene:
{{"line": "narration", "set": "one set name", "shot": {{"type": "wide|hero|two|desk|board|banner", "a": "cast id", "b": "cast id"}},
 "actors": [{{"id": "cast id", "mark": "one mark", "acting": "present|slam|read|stare|shock|rage|sweat|point|happy|sad|shrug|count|talk|walk_in|sneak_out|idle"}}],
 "signs": {{"banner": {{"top": "small line", "big": "BIG NUMBER/WORD", "bottom": "small line"}}, "chalk": ["up to 4 short lines, last one is the question"],
            "ledger": {{"rows": [["item", "amount"]], "label": "LABEL:", "big": "$25M"}}}}}}
(the "chalk" lines show on that set's board/screen, the "ledger" on the paper at the desk, the "banner" on the back-wall sign)
Acting must look adult and restrained: prefer stare, read, point, sweat, shrug, talk, walk_in, sneak_out; use shock or rage only at real turning points (max 1 per minute); avoid happy and count except once.
Rules: signs are SHORT and big: banner big = one number or 1-2 words, banner top/bottom max 4 words, chalk lines max 4 words each, ledger rows max 2 words + amount;
1-3 actors per scene; numbers the narrator says must be on a sign in that scene (banner, chalk or ledger) and the shot must show it
(desk for ledger, board for chalk, banner for the banner); new visual idea every scene; vary shots (never the same shot twice in a row); start a new set with a wide shot;
the host "host" (the channel's bookkeeper) appears whenever money is counted, but mix in the other characters - each set should feel populated by people who belong there.
Cast: 6-9 characters that look different, each {{"preset": "bookkeeper|salesman|investor|ceo|founder|banker|prosecutor|agent|worker|reporter|farmer|victim|tech_billionaire|engineer|scientist|cleanroom|executive|analyst|trader|official|investor_young|resident", "name": "who", "coat": "#hex optional"}};
always include "host": {{"preset": "bookkeeper", "name": "The Bookkeeper"}}. Real people are shown only as generic cartoon roles (no likeness, no real logos or brand marks on signs - write words like "THE APP", "THE BIRD SITE" or the company name in plain text)."""

cast = None; scenes = []
for i, ch in enumerate(outline["chapters"]):
    budget = int(words / len(outline["chapters"]))
    part = ask_json(BIBLE + "\n" + SCENE_RULES + "\nReturn JSON only.", f"""Video: {outline['title']}
Verified facts you may use: {json.dumps(facts_ok)[:12000]}
Chapter {i+1}/{len(outline['chapters'])}: {json.dumps(ch)}
{'Open with this cold-open hook (pick the best): ' + json.dumps(outline.get('hooks', [])) if i == 0 else 'Continue straight from: ' + (scenes[-1]['line'] if scenes else '') + ' (previous set: ' + str(scenes[-1].get('set') if scenes else '') + ')'}
{'End with a quotable closer under 15 words.' if i == len(outline['chapters']) - 1 else ''}
Write ~{budget} narration words.
JSON: {{"cast": {{...}} (only in chapter 1, keep ids stable afterwards: {json.dumps(cast) if cast else 'define it'}), "scenes": [...]}}""", max_tokens=16000, need=("scenes",))
    if not cast:
        cast = part.get("cast") or {"host": {"preset": "bookkeeper", "name": "The Bookkeeper"}}
    scenes += part.get("scenes", [])
cast.setdefault("host", {"preset": "bookkeeper", "name": "The Bookkeeper"})

check = ask(BIBLE, f"""Fact-check this narration against the facts list. List every sentence that states something not supported,
or states an allegation as proven, as markdown bullets "- scene N: problem → fix". If all is fine say "No problems found."
Facts: {json.dumps(outline.get('facts', []))[:14000]}
Narration: {json.dumps([f"{i}: {s['line']}" for i, s in enumerate(scenes)])[:30000]}""", max_tokens=6000)

if "no problems found" not in check.lower():
    # apply the fact-check fixes to the narration before anything is voiced
    fixed = ask_json(BIBLE + "\nReturn JSON only.", f"""Apply these fact-check fixes. Return {{"lines": {{"<scene number>": "corrected narration"}}}} only for scenes that change.
Keep each line about the same length and keep the tone. Fixes:\n{check}\nNarration: {json.dumps([f"{i}: {s['line']}" for i, s in enumerate(scenes)])[:30000]}""", max_tokens=6000)
    for k, v in (fixed.get("lines") or {}).items():
        if str(k).isdigit() and int(k) < len(scenes) and v: scenes[int(k)]["line"] = v
    check += "\n\n**Fixes applied automatically before voicing.**"

story = {"title": outline["title"], "topic": topic, "minutes": minutes, "description": outline.get("description", ""), "cast": cast, "scenes": scenes}
out = ROOT / "stories"; out.mkdir(exist_ok=True)
(out / f"{slug}.json").write_text(json.dumps(story, indent=1, ensure_ascii=False))
nw = sum(len(s["line"].split()) for s in scenes)
(out / f"{slug}_review.md").write_text(f"# {outline['title']}\n\n{nw} words, ~{nw / WPM:.1f} min, {len(scenes)} scenes\n\n## Fact check\n{check}\n\n## Facts\n" +
    "\n".join(f"- [{f.get('confidence')}] {f.get('claim')} — {f.get('source')}" for f in outline.get("facts", [])) +
    "\n\n## Narration\n" + "\n".join(f"{i}. {s['line']}" for i, s in enumerate(scenes)) + f"\n\n## Description\n{outline.get('description', '')}\n")
print(f"stories/{slug}.json")
