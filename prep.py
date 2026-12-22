"""Narration + timing for the cartoon stories.

  python prep.py stories/brain_night_en.json
Writes into public/<story>/: vo_<n>.mp3, music.wav, timeline.json (scene durations, word timings).
"""
import asyncio
import json
import subprocess
import sys
import time
import wave
from pathlib import Path

import edge_tts
import numpy as np

ROOT = Path(__file__).resolve().parent
FPS = 30
script = Path(sys.argv[1])
s = json.loads(script.read_text(encoding="utf-8"))
story = script.stem
pub = ROOT / "public" / story
pub.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)


async def speak(text, voice, mp3, rate="+0%"):
    words = []
    with open(mp3, "wb") as f:
        async for c in edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary").stream():
            if c["type"] == "audio":
                f.write(c["data"])
            elif c["type"] == "WordBoundary":
                words.append({"w": c["text"], "s": c["offset"] / 1e7, "e": (c["offset"] + c["duration"]) / 1e7})
    return words


def speak_retry(text, voice, mp3):
    for attempt in range(4):  # the free voice service drops connections now and then
        try:
            return asyncio.run(speak(text, voice, mp3, s.get("rate", "+0%")))
        except Exception as e:
            print("tts retry:", e)
            time.sleep(10)
    sys.exit("voice service failed")


def duration(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                                capture_output=True, text=True).stdout)


scenes, t = [], 0.6  # short lead-in before the first line
for n, sc in enumerate(s["scenes"], 1):
    mp3 = pub / f"vo_{n}.mp3"
    words = speak_retry(sc["text"], s.get("voice", "en-US-AndrewNeural"), mp3)
    d = duration(mp3)
    entry = {"n": n, "start": round(t, 3), "voice": round(d, 3), "dur": round(d + 0.55, 3),
             "words": [{**x, "s": round(x["s"] + t, 3), "e": round(x["e"] + t, 3)} for x in words]}
    scenes.append(entry)
    t += d + 0.55
total = t + 1.4  # hold the last shot for the outro
print(f"{story}: {total:.1f}s, scenes {[sc['dur'] for sc in scenes]}")

# gentle music: soft pad + music-box arpeggio + ocean wash, mixed under the voice
SR = 48000
N = int(total * SR)
tt = np.arange(N) / SR
chords = [[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7]]
bar = 2.4
pad = np.zeros(N)
box = np.zeros(N)
for b in range(int(total / bar) + 1):
    ch = chords[b % 4]
    i0, i1 = int(b * bar * SR), min(N, int((b + 1) * bar * SR))
    seg = tt[i0:i1] - b * bar
    env = np.minimum(1, seg / 0.6) * np.minimum(1, (bar - seg) / 0.6)
    for f in ch:
        pad[i0:i1] += env * (np.sin(2 * np.pi * f / 2 * tt[i0:i1]) + 0.3 * np.sin(2 * np.pi * f * tt[i0:i1]))
    for k, f in enumerate(ch + [ch[1] * 2]):  # four plucks per bar, one octave up
        j0 = i0 + int(k * bar / 4 * SR)
        if j0 >= N:
            break
        L = min(N - j0, int(1.6 * SR))
        x = np.arange(L) / SR
        box[j0: j0 + L] += np.exp(-x * 3.2) * (np.sin(2 * np.pi * f * 2 * x) + 0.25 * np.sin(2 * np.pi * f * 4 * x))
noise = rng.standard_normal(N)
kernel = np.ones(400) / 400
wash = np.convolve(noise, kernel, mode="same") * (0.55 + 0.45 * np.sin(2 * np.pi * tt / 7.0)) * 6
fade = np.minimum(1, tt / 1.5) * np.minimum(1, (total - tt) / 1.5)
mix = (0.05 * pad + 0.07 * box + 0.05 * wash) * fade
mix = np.clip(mix / max(1e-6, np.abs(mix).max()) * 0.5, -1, 1)
stereo = np.stack([mix, np.roll(mix, 240)], 1)
with wave.open(str(pub / "music.wav"), "wb") as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes((stereo * 32767).astype(np.int16).tobytes())

(pub / "timeline.json").write_text(json.dumps({"title": s["title"], "fps": FPS, "total": round(total, 3),
                                               "frames": int(total * FPS), "scenes": scenes}, indent=1))
