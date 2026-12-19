"""Claude Messages API client for kie.ai (KIE_API_KEY) or the official Anthropic API (ANTHROPIC_API_KEY). Models in config.json."""
import json, os, re, sys, time, requests

import pathlib
CFG = json.loads((pathlib.Path(__file__).resolve().parent.parent / "config.json").read_text())
KIE = os.environ.get("KIE_API_KEY", "").strip()
ANT = os.environ.get("ANTHROPIC_API_KEY", "").strip()
# the official Anthropic API wins if both are set (it has web search); kie.ai is the fallback for text
USE_KIE = bool(KIE) and not ANT
KEY = ANT or KIE
BASE = "https://api.kie.ai/claude" if USE_KIE else "https://api.anthropic.com"
MODEL = CFG["kie_model"] if USE_KIE else CFG["anthropic_model"]
# running cost of this job (official API prices per million tokens; Sonnet 5.5: $2 in, $10 out, $10 per 1,000 searches)
PRICE_IN, PRICE_OUT = CFG.get("price_in", 2.0), CFG.get("price_out", 10.0)
USAGE = {"in": 0, "out": 0, "search": 0, "calls": 0}
import atexit
def _report():
    if USAGE["calls"]:
        usd = USAGE["in"] / 1e6 * PRICE_IN + USAGE["out"] / 1e6 * PRICE_OUT + USAGE["search"] * 0.01
        line = f"Claude API: {USAGE['calls']} calls, {USAGE['in']:,} input + {USAGE['out']:,} output tokens, {USAGE['search']} searches = about ${usd:.2f}"
        print(line, file=sys.stderr, flush=True)
        if os.environ.get("GITHUB_STEP_SUMMARY"):
            with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as f: f.write(f"\n**{line}**\n")
atexit.register(_report)


def ask(system: str, user: str, max_tokens: int = 16000, search: bool = False) -> str:
    if not KEY:
        raise SystemExit("Missing secret: add KIE_API_KEY (or ANTHROPIC_API_KEY) in GitHub → Settings → Secrets and variables → Actions")
    body = {"model": MODEL, "max_tokens": max_tokens, "system": system, "stream": False,
            "messages": [{"role": "user", "content": user}]}
    if search and not USE_KIE:  # web search tool: official API only
        body["tools"] = [{"type": "web_search_20250305", "name": "web_search", "max_uses": 8}]
    headers = {"content-type": "application/json", "anthropic-version": "2023-06-01",
               "x-api-key": KEY, "authorization": f"Bearer {KEY}"}
    for attempt in range(4):
        r = requests.post(f"{BASE.rstrip('/')}/v1/messages", headers=headers, json=body, timeout=600)
        if r.status_code == 400 and "tools" in body:
            body.pop("tools"); continue
        if r.status_code in (429, 500, 502, 503, 529):
            time.sleep(15 * (attempt + 1)); continue
        if r.status_code != 200:
            raise SystemExit(f"LLM error {r.status_code}: {r.text[:500]}")
        data = r.json()
        if isinstance(data, dict) and "content" not in data and "data" in data:  # some proxies wrap the reply
            data = data["data"]
        u = data.get("usage") or {}
        USAGE["calls"] += 1
        USAGE["in"] += int(u.get("input_tokens") or 0) + int(u.get("cache_read_input_tokens") or 0) + int(u.get("cache_creation_input_tokens") or 0)
        USAGE["out"] += int(u.get("output_tokens") or 0)
        USAGE["search"] += int((u.get("server_tool_use") or {}).get("web_search_requests") or 0)
        txt = "".join(b.get("text", "") for b in data.get("content", []) if b.get("type") == "text")
        if txt.strip():
            return txt
        print(f"empty reply (stop_reason={data.get('stop_reason')}, blocks={[b.get('type') for b in data.get('content', [])]}); retrying", flush=True)
        body.pop("tools", None)
    raise SystemExit("LLM kept failing")


def _parse(txt: str):
    """pick the JSON object in the reply: every fenced block, then the outermost braces; the largest valid one wins"""
    cands = re.findall(r"```(?:json)?\s*(.*?)```", txt, re.S) + [txt[txt.find("{"): txt.rfind("}") + 1]]
    best = None
    for c in cands:
        try:
            v = json.loads(c)
            if isinstance(v, dict) and (best is None or len(json.dumps(v)) > len(json.dumps(best))): best = v
        except json.JSONDecodeError:
            pass
    return best


def ask_json(system: str, user: str, need: tuple = (), **kw):
    """ask for JSON; retries (last time without web search) until the keys in `need` are present"""
    for attempt in range(3):
        txt = ask(system, user + ("\n\nReturn ONE JSON object only, no prose." if attempt else ""), **{**kw, "search": kw.get("search", False) and attempt == 0})
        v = _parse(txt)
        if v is None:
            fix = ask("Return ONLY valid JSON. Fix the syntax of the JSON the user gives you; change nothing else.", txt[txt.find("{"): txt.rfind("}") + 1], max_tokens=32000)
            v = _parse(fix)
        if v is not None and all(k in v for k in need):
            return v
        print(f"JSON reply missing {need} (attempt {attempt + 1}); retrying", flush=True)
    raise SystemExit(f"The model did not return the expected JSON {need}")
