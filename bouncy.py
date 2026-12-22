"""Upbeat comedy bed (plucks + bass + shaker) over a story's music.wav: python bouncy.py <story>"""
import json
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48000
pub = Path(__file__).resolve().parent / "public" / sys.argv[1]
total = json.loads((pub / "timeline.json").read_text())["total"]
N = int(total * SR)
out = np.zeros(N)
beat = 60 / 118
rng = np.random.default_rng(2)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def put(sig, at, gain):
    i = int(at * SR)
    if i < N:
        sig = sig[: N - i]
        out[i: i + len(sig)] += sig * gain


def pluck(m, dur, dec):
    x = np.arange(int(dur * SR)) / SR
    return sum(np.sin(2 * np.pi * hz(m) * k * x) / k for k in (1, 2, 3)) * np.exp(-x * dec) * np.minimum(1, x * 400)


prog = [[60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74]]  # C Am F G
for bar in range(int(total / (4 * beat)) + 1):
    c, t0 = prog[bar % 4], bar * 4 * beat
    for k, (pos, n) in enumerate([(0, 0), (0.75, 1), (1.5, 2), (2, 1), (2.5, 2), (3.5, 0)]):
        put(pluck(c[n] + 12, 0.4, 11), t0 + pos * beat, 0.16)
    for pos, o in [(0, -24), (1.5, -24), (2, -17), (3, -24)]:
        put(pluck(c[0] + o, 0.5, 7), t0 + pos * beat, 0.3)
    for k in range(8):
        n = rng.standard_normal(int(0.05 * SR)) * np.exp(-np.arange(int(0.05 * SR)) / SR * 80)
        put(n, t0 + k * beat / 2, 0.05 if k % 2 else 0.02)
tt = np.arange(N) / SR
out *= np.minimum(1, tt / 0.1) * np.minimum(1, (total - tt) / 1.2)
out = out / np.abs(out).max() * 0.6
with wave.open(str(pub / "music.wav"), "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((out * 32767).astype(np.int16).tobytes())
print("bouncy music ->", pub)
