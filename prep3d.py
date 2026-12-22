"""Voice on a fixed beat + rising music for the 3D What If videos: python prep3d.py stories/whatif3d/<name>.json
Writes public/<name>/vo_<n>.mp3, music.wav, timeline.json (line n starts at n * step seconds)."""
import asyncio
import json
import sys
import time
import wave
from pathlib import Path

import edge_tts
import numpy as np

src = Path(sys.argv[1])
s = json.loads(src.read_text(encoding="utf-8"))
pub = Path(__file__).resolve().parent / "public" / src.stem
pub.mkdir(parents=True, exist_ok=True)
STEP, FPS, SR = s["step"], 30, 48000


async def speak(text, mp3, rate):
    words = []
    with open(mp3, "wb") as f:
        async for c in edge_tts.Communicate(text, s["voice"], rate=rate, boundary="WordBoundary").stream():
            if c["type"] == "audio":
                f.write(c["data"])
            elif c["type"] == "WordBoundary":
                words.append([c["text"], c["offset"] / 1e7, (c["offset"] + c["duration"]) / 1e7])
    return words


scenes = []
for n, text in enumerate(s["lines"]):
    for rate in ("+8%", "+16%", "+24%", "+32%"):  # speed up only if the line does not fit its slot
        for attempt in range(6):
            try:
                words = asyncio.run(asyncio.wait_for(speak(text, pub / f"vo_{n}.mp3", rate), 25))
                break
            except Exception as e:
                print("tts retry:", e)
                time.sleep(25)
        else:
            sys.exit("voice service failed")
        if words[-1][2] < STEP - 0.25:
            break
    t0 = n * STEP + (0.15 if n else 0.1)
    print(n, rate, round(words[-1][2], 2))
    scenes.append({"n": n, "start": t0, "words": [{"w": w, "s": round(t0 + a, 3), "e": round(t0 + b, 3)} for w, a, b in words]})
total = len(s["lines"]) * STEP + 0.6
(pub / "timeline.json").write_text(json.dumps({"title": s["title"], "fps": FPS, "total": total, "frames": int(total * FPS), "scenes": scenes}, indent=1))

N = int(total * SR)
out, rng = np.zeros(N), np.random.default_rng(4)


def put(x, at, g):
    i = int(at * SR)
    if 0 <= i < N:
        x = x[: N - i]
        out[i: i + len(x)] += x * g


for k in range(len(s["lines"])):  # each step: lower drone, faster pulse, riser into the next hit
    t0, gap = k * STEP, STEP / (4 + 2 * k)
    x = np.arange(STEP * SR) / SR
    f = 110 * 2 ** (-k / 12)
    put((np.sin(2 * np.pi * f * x) + 0.5 * np.sin(2 * np.pi * f * 1.5 * x) + 0.3 * np.sign(np.sin(2 * np.pi * f / 2 * x))) * np.minimum(1, x * 6) * np.minimum(1, (STEP - x) * 6), t0, 0.1)
    y = np.arange(int(0.22 * SR)) / SR
    for j in range(4 + 2 * k):
        put(np.sin(2 * np.pi * np.cumsum(90 * np.exp(-y * 14) + 42) / SR) * np.exp(-y * 14), t0 + j * gap, 0.5)
        put(rng.standard_normal(len(y)) * np.exp(-y * 90), t0 + (j + 0.5) * gap, 0.05)
    r = np.arange(int(0.9 * SR)) / SR
    put(np.convolve(rng.standard_normal(len(r)), np.ones(12) / 12, "same") * (r / 0.9) ** 3, t0 + STEP - 0.9, 0.5)
out /= np.abs(out).max() * 1.6
with wave.open(str(pub / "music.wav"), "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
