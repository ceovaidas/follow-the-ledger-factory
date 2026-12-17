"""Sound for a timeline: narration (unchanged level) + sparse music box / glockenspiel / pluck bed + light SFX on the beats.
Beat frames mirror src/engine/Story.tsx (hitAt / shockAt). Writes job/mix.wav (48 kHz stereo, ~-14 LUFS by RMS)."""
import wave, numpy as np

SR, FPS = 48000, 30
rng = np.random.default_rng(3)


def hit_at(a, n): return a + min(10, max(6, round(n * 0.15)))
def shock_at(a, n): return a + max(14, round(n * 0.35))


def _t(n): return np.arange(n) / SR


def note(f, d, kind="box"):
    n = int(SR * d); x = _t(n)
    if kind == "box": y = (np.sin(2*np.pi*f*x) + 0.4*np.sin(2*np.pi*f*2.01*x) + 0.15*np.sin(2*np.pi*f*4.2*x)) * np.exp(-x*5.5)
    elif kind == "glock": y = (np.sin(2*np.pi*f*x) + 0.25*np.sin(2*np.pi*f*2.76*x)) * np.exp(-x*3.0)
    else:  # soft pluck: decaying filtered saw
        y = sum(np.sin(2*np.pi*f*k*x) / k for k in range(1, 6)) * np.exp(-x*6)
    return y * np.minimum(1, x / 0.003)


def whoosh(d=0.45):
    n = int(SR * d); x = np.linspace(0, 1, n); w = rng.normal(0, 1, n)
    k = np.ones(40) / 40; y = np.convolve(w, k, "same") - np.convolve(w, np.ones(400) / 400, "same")
    return y * np.sin(np.pi * x) ** 2 * 3.0


def thud():
    x = _t(int(SR * 0.35)); return np.sin(2*np.pi*(90 - 50*x)*x) * np.exp(-x*14) + 0.3*rng.normal(0, 1, len(x))*np.exp(-x*40)


def pop():
    x = _t(int(SR * 0.15)); return np.sin(2*np.pi*(300 + 900*x)*x) * np.exp(-x*30)


def hiss(d=1.5):
    n = int(SR*d); x = np.linspace(0, 1, n); return np.diff(np.concatenate([[0], rng.normal(0, 1, n)])) * 0.25 * np.sin(np.pi*x) ** 0.5


def put(buf, sig, sec, g=1.0):
    i = int(sec * SR)
    if 0 <= i < len(buf): j = min(len(buf), i + len(sig)); buf[i:j] += sig[:j - i] * g


def read_wav(p):
    with wave.open(str(p)) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        return a.reshape(-1, w.getnchannels()).mean(1)


def mix(tl, job):
    total = tl["frames"] / FPS; N = int(total * SR) + SR
    voice, mus, sfx = np.zeros(N), np.zeros(N), np.zeros(N)
    for s in tl["scenes"]:
        if s.get("wav"): put(voice, read_wav(job / s["wav"]), s["start"] / FPS)
    m = lambda k: 440 * 2 ** ((k - 69) / 12)
    mel = [74, None, 77, 76, 74, None, 72, 74, 69, None, 72, 74, 77, None, 76, None]
    bass = [50, 50, 46, 46, 48, 48, 45, 45]; e = 60 / 92 / 2
    for i in range(int(total / e)):
        k = mel[i % 16]; s = i * e
        if k and ((i // 16) % 2 == 0 or i % 2 == 0): put(mus, note(m(k), 1.2), s, 0.22)
        if i % 4 == 0: put(mus, note(m(bass[(i // 4) % 8]), 1.0, "pluck"), s, 0.25)
        if i % 32 == 16: put(mus, note(m(86), 1.5, "glock"), s, 0.1)
    for s in tl["scenes"]:
        a, n = s["start"], s["end"] - s["start"]; t0 = a / FPS
        put(sfx, whoosh(), t0 - 0.2, 0.35)
        for ac in s["actors"]:
            act = ac.get("acting")
            if act == "present": put(sfx, note(m(93), 1.2, "glock"), hit_at(a, n) / FPS, 0.5)
            if act == "slam": put(sfx, thud(), hit_at(a, n) / FPS, 0.9)
            if act == "shock": put(sfx, pop(), shock_at(a, n) / FPS, 0.8); put(sfx, thud() * 0.4, (shock_at(a, n) + 6) / FPS, 0.5)
            if act == "rage": put(sfx, hiss(), t0 + 0.3, 0.25)
            if act == "happy": put(sfx, note(m(88), 0.8, "glock"), hit_at(a, n) / FPS, 0.3)
            if act in ("walk_in", "sneak_out"):
                for q in range(int(n / 7)): put(sfx, np.sin(2*np.pi*1200*_t(3800)) * np.exp(-_t(3800)*60), (a + q * 7) / FPS, 0.12)
    # music sits well under the voice and ducks while someone talks
    env = np.convolve((np.abs(voice) > 0.02).astype(float), np.ones(SR // 5) / (SR // 5), "same")
    bed = mus * (0.55 - 0.3 * np.clip(env * 3, 0, 1)) + sfx * 0.6
    vr = np.sqrt(np.mean(voice[voice != 0] ** 2)) if np.any(voice) else 0.1
    out = voice / max(vr, 1e-4) * 0.2 + bed * 0.2  # voice RMS ≈ 0.2 (~-14 LUFS); bed ~16-19 dB under
    out = np.tanh(out * 1.1) / np.tanh(1.1)
    fl = int(0.12 * SR); out[-fl:] *= np.linspace(1, 0, fl)
    st = (np.stack([out, out], 1) * 32767).clip(-32767, 32767).astype(np.int16)
    with wave.open(str(job / "mix.wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
