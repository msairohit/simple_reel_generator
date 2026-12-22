import math
import os
import struct
import wave

SAMPLE_RATE = 44100
OUT_DIR = os.path.join("public", "sfx")


def write_wav(path, samples):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with wave.open(path, "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        frames = bytearray()
        for s in samples:
            clamped = max(-1.0, min(1.0, s))
            frames.extend(struct.pack("<h", int(clamped * 32767)))
        wf.writeframes(bytes(frames))


def make_tick():
    duration = 0.085
    count = int(SAMPLE_RATE * duration)
    samples = []
    for i in range(count):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 68.0)
        val = (
            math.sin(2 * math.pi * 1180 * t) * 0.65
            + math.sin(2 * math.pi * 2360 * t) * 0.25
        ) * env
        samples.append(val * 0.55)
    write_wav(os.path.join(OUT_DIR, "tick.wav"), samples)


def make_reveal_chime():
    duration = 1.15
    count = int(SAMPLE_RATE * duration)
    freqs = [523.25, 659.25, 783.99, 1046.50]  # Warm C major arpeggio chime
    samples = [0.0] * count
    for idx, f in enumerate(freqs):
        start = int(idx * 0.075 * SAMPLE_RATE)
        for i in range(start, count):
            t = (i - start) / SAMPLE_RATE
            env = math.exp(-t * 3.6) * (1 - math.exp(-t * 95.0))
            samples[i] += (
                math.sin(2 * math.pi * f * t) * 0.28
                + math.sin(2 * math.pi * f * 2 * t) * 0.08
            ) * env
    write_wav(os.path.join(OUT_DIR, "reveal.wav"), samples)


if __name__ == "__main__":
    make_tick()
    make_reveal_chime()
    print("Generated public/sfx/tick.wav and public/sfx/reveal.wav")
