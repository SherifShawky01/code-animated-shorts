"""Chiptune bed + blip for pixel-art videos: python chiptune.py <folder> <seconds>"""
import sys
import wave
from pathlib import Path

import numpy as np

SR = 44100
folder = Path(__file__).resolve().parent / "public" / sys.argv[1]
folder.mkdir(parents=True, exist_ok=True)
total = float(sys.argv[2])
N = int(total * SR)
out = np.zeros(N)
bpm = 112
beat = 60 / bpm
note = lambda m: 440 * 2 ** ((m - 69) / 12)
prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G


def sq(f, dur, duty=0.5):
    x = np.arange(int(dur * SR)) / SR
    return np.where((x * f) % 1 < duty, 1.0, -1.0)


def tri(f, dur):
    x = np.arange(int(dur * SR)) / SR
    return 2 * np.abs(2 * ((x * f) % 1) - 1) - 1


def put(sig, at, gain):
    i = int(at * SR)
    if i >= N:
        return
    sig = sig[: N - i]
    out[i: i + len(sig)] += sig * gain


rng = np.random.default_rng(3)
t, bar = 0.0, 0
while t < total:
    ch = prog[bar % 4]
    for k in range(8):  # arpeggio in 8ths
        m = ch[k % 3] + 12 + (12 if k in (3, 7) else 0)
        s = sq(note(m), beat / 2 * 0.9, 0.25) * np.exp(-np.arange(int(beat / 2 * 0.9 * SR)) / SR * 6)
        put(s, t + k * beat / 2, 0.09)
    for k in range(4):  # bass on beats
        put(tri(note(ch[0] - 12), beat * 0.95), t + k * beat, 0.22)
        h = rng.standard_normal(int(0.04 * SR)) * np.exp(-np.arange(int(0.04 * SR)) / SR * 90)
        put(h, t + k * beat + beat / 2, 0.08)
    if bar % 2 == 1:  # little lead phrase every other bar
        for k, m in enumerate([ch[2] + 24, ch[1] + 24, ch[0] + 24, ch[1] + 24]):
            put(sq(note(m), beat * 0.45, 0.5) * 0.8, t + k * beat, 0.05)
    t += beat * 4
    bar += 1
fade = np.minimum(1, np.arange(N) / SR / 1.0) * np.minimum(1, (total - np.arange(N) / SR) / 1.5)
out = np.clip(out * fade / max(1e-6, np.abs(out).max()) * 0.6, -1, 1)
with wave.open(str(folder / "music.wav"), "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((out * 32767).astype(np.int16).tobytes())
b = sq(note(84), 0.07, 0.5) * np.linspace(1, 0, int(0.07 * SR)) * 0.5
b = np.concatenate([b, sq(note(91), 0.06, 0.5) * np.linspace(1, 0, int(0.06 * SR)) * 0.5])
with wave.open(str(folder / "blip.wav"), "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((b * 32767).astype(np.int16).tobytes())
print("music + blip ->", folder)
