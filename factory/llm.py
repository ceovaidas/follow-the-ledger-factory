"""Claude Messages API client for kie.ai (KIE_API_KEY) or the official Anthropic API (ANTHROPIC_API_KEY). Models in config.json."""
import json, os, re, time, requests

import pathlib
CFG = json.loads((pathlib.Path(__file__).resolve().parent.parent / "config.json").read_text())
KIE = os.environ.get("KIE_API_KEY", "").strip()
ANT = os.environ.get("ANTHROPIC_API_KEY", "").strip()
# kie.ai key wins if both are set (cheaper); otherwise the official Anthropic API
KEY = KIE or ANT
BASE = "https://api.kie.ai/claude" if KIE else "https://api.anthropic.com"
MODEL = CFG["kie_model"] if KIE else CFG["anthropic_model"]


def ask(system: str, user: str, max_tokens: int = 16000, search: bool = False) -> str:
    if not KEY:
        raise SystemExit("Missing secret: add KIE_API_KEY (or ANTHROPIC_API_KEY) in GitHub → Settings → Secrets and variables → Actions")
    body = {"model": MODEL, "max_tokens": max_tokens, "system": system, "stream": False,
            "messages": [{"role": "user", "content": user}]}
    if search and not KIE:  # web search tool: official API only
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
        return "".join(b.get("text", "") for b in data.get("content", []) if b.get("type") == "text")
    raise SystemExit("LLM kept failing")


def ask_json(system: str, user: str, **kw):
    txt = ask(system, user, **kw)
    m = re.search(r"```(?:json)?\s*(.*?)```", txt, re.S)
    raw = m.group(1) if m else txt[txt.find("{"): txt.rfind("}") + 1]
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        fix = ask("Return ONLY valid JSON. Fix the syntax of the JSON the user gives you; change nothing else.", raw, max_tokens=32000)
        return json.loads(fix[fix.find("{"): fix.rfind("}") + 1])
