"""Synthesize quiet laptop keystrokes and trackpad clicks for the scene."""
from array import array
from math import exp, pi, sin
from pathlib import Path
from random import Random
import sys
from wave import open as wave_open

RATE = 48000
DURATION = 13.0
random = Random(72)
samples = [0.0] * round(RATE * DURATION)


def tap(time, level, pitch):
    offset = round(time * RATE)
    previous = 0.0
    for index in range(round(RATE * 0.022)):
        t = index / RATE
        noise = random.uniform(-1, 1)
        impulse = (1.0 - exp(-t * 3500)) * exp(-t * 230)
        resonance = 0.53 * sin(2 * pi * pitch * t)
        samples[offset + index] += level * impulse * (0.31 * (noise - previous) + resonance)
        previous = noise


typing = [
    (0.41, 1.25, 1.36, 43),
    (1.95, 2.57, 2.76, 31),
    (3.57, 4.25, 4.42, 44),
    (5.53, 6.10, 6.22, 40),
    (6.82, 7.14, 7.25, 19),
]
for start, finish, enter, length in typing:
    for i in range(0, length, 2):
        time = start + i / length * (finish - start) + random.uniform(-0.004, 0.004)
        tap(time, random.uniform(0.055, 0.118), random.uniform(590, 1000))
    tap(enter, 0.148, 540)

for time in (2.99, 3.32, 5.27, 5.50, 6.56, 6.78, 6.97, 7.35, 8.32, 9.16, 10.04):
    tap(time, 0.09, 1080)

openings = (
    1.46, 1.71, 3.42, 4.68, 5.19, 6.28, 7.56, 8.06, 8.51, 8.91,
    9.27, 9.59, 9.88, 10.14, 10.38, 10.61, 10.82, 11.02, 11.20, 11.37,
    11.53, 11.68, 11.82, 11.95, 12.07, 12.18, 12.29, 12.39, 12.49, 12.58,
    12.67, 12.75, 12.83,
)
for time in openings:
    tap(time - 0.024, 0.095 if time < 10.38 else 0.07, 660)
    tap(time + 0.011, 0.04, 920)

waveform = array("h", (round(32767 * max(-1.0, min(1.0, sample))) for sample in samples))
output = Path(sys.argv[1])
with wave_open(str(output), "wb") as file:
    file.setnchannels(1)
    file.setsampwidth(2)
    file.setframerate(RATE)
    file.writeframes(waveform.tobytes())
