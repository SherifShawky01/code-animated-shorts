"""Small cartoon sound effects, synthesized: python sfx.py -> public/sfx/*.wav"""
import wave
from pathlib import Path

import numpy as np

SR = 48000
out = Path(__file__).resolve().parent / "public" / "sfx"
out.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(1)


def save(name, x):
    x = np.clip(x / max(1e-6, np.abs(x).max()) * 0.8, -1, 1)
    with wave.open(str(out / f"{name}.wav"), "wb") as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
        f.writeframes((x * 32767).astype(np.int16).tobytes())


def t(sec):
    return np.arange(int(sec * SR)) / SR


x = t(0.14); save("pop", np.sin(2 * np.pi * (300 + 1400 * x / 0.14) * x) * np.exp(-x * 30))
x = t(0.45); n = rng.standard_normal(len(x))
save("whoosh", np.convolve(n, np.ones(30) / 30, "same") * np.sin(np.pi * x / 0.45) ** 2 * (1 + np.sin(2 * np.pi * 9 * x)))
x = t(1.0); save("ding", sum(np.sin(2 * np.pi * f * x) * np.exp(-x * d) for f, d in [(1320, 4), (2640, 7), (1980, 6)]))
x = t(1.3); save("alarm", np.sign(np.sin(2 * np.pi * np.where((x * 4).astype(int) % 2 == 0, 880, 660) * x)) * 0.5 * np.minimum(1, (1.3 - x) * 5))
x = t(0.7); f = 520 * np.exp(-x * 1.6); save("cringe", np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * x)) * np.exp(-x * 2))
x = t(0.9); save("roar", np.convolve(rng.standard_normal(len(x)), np.ones(60) / 60, "same") * np.sin(np.pi * x / 0.9) * (1 + 0.6 * np.sin(2 * np.pi * 30 * x)))
x = t(0.25); save("scribble", np.convolve(rng.standard_normal(len(x)), np.ones(8) / 8, "same") * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * x)))
x = t(0.35); f = 900 * np.exp(-x * 9) + 150 + 500 * np.abs(np.sin(2 * np.pi * 5 * x)); save("scratch", (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4 + rng.standard_normal(len(x)) * 0.5) * np.exp(-x * 4))
x = t(0.55); save("boom", (np.sin(2 * np.pi * np.cumsum(120 * np.exp(-x * 5) + 35) / SR) + 0.35 * rng.standard_normal(len(x)) * np.exp(-x * 18)) * np.exp(-x * 5))
x = t(0.4); save("glitch", np.sign(np.sin(2 * np.pi * np.repeat(rng.uniform(150, 2200, 20), len(x) // 20 + 1)[: len(x)] * x)) * (1 - x / 0.4))
x = t(0.22); n = rng.standard_normal(len(x)); save("slice", np.diff(n, prepend=0) * np.sin(np.pi * x / 0.22) ** 3)
x = t(0.16); save("clap", rng.standard_normal(len(x)) * np.exp(-x * 45))
print("sfx:", sorted(p.name for p in out.iterdir()))
