"""Deterministic offline instruments, room and Ogg/Opus mastering for Bloodletting.

Only the exported audio is needed in the browser. No external samples or soundfonts.
"""
from functools import lru_cache
from pathlib import Path
import os
import shutil
import subprocess

import numpy as np
from scipy import signal

ROOT = Path(__file__).resolve().parent
BIN = Path(os.environ.get("LOCALAPPDATA", "")) / "Microsoft/WinGet/Links"
FFMPEG = os.getenv("FFMPEG") or shutil.which("ffmpeg") or str(BIN / "ffmpeg.exe")
SR = 32000
TAU = np.pi * 2
F = np.float32
rng = np.random.default_rng(74)
GUARD = .125


def seed(n):
    rng.bit_generator.state = np.random.default_rng(74000 + n).bit_generator.state


def clock(d):
    return np.arange(round(SR * d), dtype=F) / SR


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def db(x):
    return 10 ** (x / 20)


def rms(x):
    return float(np.sqrt(np.mean(np.square(x), dtype=np.float64)))


def unit(x):
    return x / max(.0000001, rms(x))


def ease(x):
    v = np.clip(x, 0, 1)
    return v * v * (3 - 2 * v)


def gate(t, attack=.004, release=.025):
    return ease(t / attack) * ease((t[-1] - t) / release)


def drift(t, freq):
    anchors = np.arange(0, t[-1] + 2 / freq, 1 / freq)
    return np.interp(t, anchors, rng.normal(size=len(anchors))).astype(F)


def band(x, lo, hi, order=2):
    if not lo:
        mode, freq = 'lowpass', hi
    elif not hi:
        mode, freq = 'highpass', lo
    else:
        mode, freq = 'bandpass', [lo, hi]
    sos = signal.butter(order, freq, btype=mode, fs=SR, output='sos')
    return signal.sosfilt(sos, x, axis=-1).astype(F)


def air(t, lo=40, hi=8000):
    return unit(band(rng.standard_normal(len(t), dtype=F), lo, hi))


def sweep(t, f0, f1, rate):
    """Integral of an exponential pitch trajectory, frequencies in Hz."""
    return TAU * (f1 * t + (f0 - f1) * rate * (1 - np.exp(-t / rate)))


def bell(d, root, partials, attack=.001, fall=.0, beating=0):
    """Each mode has its own amplitude and decay time in seconds to 1/e."""
    t = clock(d)
    y = np.zeros_like(t)
    for k, a, tau in partials:
        freq = root * k
        if freq > .45 * SR:
            continue
        phase = sweep(t, freq * (1 + fall), freq, .019)
        phase += rng.uniform(-1, 1)
        ring = np.sin(phase)
        if beating:
            ring += .45 * np.sin(phase + TAU * (beating * k ** .6) * t)
        y += ring * a * np.exp(-t / tau)
    return y * gate(t, attack, min(.076, d * .18))


def tap(f, body=.12, bite=.4):
    """Tensioned skin over a short resonant cavity."""
    t = clock(body * 4)
    base = sweep(t, f * 2.24, f, .019)
    y = np.sin(base) * np.exp(-t / body)
    y += .37 * np.sin(1.58 * base + .6) * np.exp(-t / (.62 * body))
    y += .19 * np.sin(2.18 * base) * np.exp(-t / (.51 * body))
    y += bite * air(t, 230, 1260) * np.exp(-t / .014)
    return y * gate(t, .0016, .045)


@lru_cache(maxsize=12)
def impulse(length, channel):
    """Independent diffuse tails. Same physical room for each instrument."""
    room = np.random.default_rng(116 + round(length * 100) + channel)
    t = clock(length)
    noise = room.standard_normal(len(t), dtype=F)
    early = [(19, .44), (29, -.34), (41, .23), (46, .24), (61, -.21), (73, .23)]
    ir = np.zeros_like(t)
    for lo, hi, decay, amp in ((85, 500, 5.8, .59), (490, 2650, 7, 1), (2700, 9800, 13, .7)):
        tail = band(noise, lo, hi) * np.exp(-t * (decay / length))
        ir += tail * amp
    ir *= ease((t - .022) / .040) * ease((length - t) / .085)
    ir /= np.linalg.norm(ir)
    for ms, amplitude in early:
        ir[round((ms + room.uniform(-3, 3)) * SR / 1000)] += amplitude
    return band(ir, 84, 9200)


class Mix:
    def __init__(self, length, room=2.8, loop=True):
        self.n = round(length * SR)
        self.loop = loop
        self.dry = np.zeros((2, self.n), F)
        self.wet = np.zeros_like(self.dry)
        self.room = room

    def put(self, at, mono, level=1, pan=0, send=.25):
        if not level:
            return
        start = round(at * SR)
        angle = (np.clip(pan, -1, 1) + 1) * np.pi / 4
        pans = (np.cos(angle), np.sin(angle))
        # Tails wrap at the score boundary. One-shots keep their own decays.
        if self.loop:
            start %= self.n
        if start < 0:
            mono = mono[-start:]
            start = 0
        while len(mono) and start < self.n:
            n = min(self.n - start, len(mono))
            for c, p in enumerate(pans):
                self.dry[c, start:start+n] += mono[:n] * F(level * p)
                if send:
                    self.wet[c, start:start+n] += mono[:n] * F(level * send * (.35 + .57 * p))
            if not self.loop:
                break
            start = 0
            mono = mono[n:]

    def render(self):
        y = self.dry.copy()
        if self.room:
            for i in (0, 1):
                echo = signal.oaconvolve(self.wet[i], impulse(self.room, i))
                y[i] += echo[:self.n]
                if self.loop:
                    for off in range(self.n, len(echo), self.n):
                        chunk = echo[off:off+self.n]
                        y[i, :len(chunk)] += chunk
        prefix = y[:, -SR//2:] if self.loop else np.zeros((2, 500), F)
        y = band(np.hstack((prefix, y)), 36, 14200)[:, -self.n:]
        if not self.loop:
            y *= gate(clock(self.n / SR), .00042, min(self.n / SR * .22, .125))
        return y


def weight(y, short=False):
    """Perceptual matching for layers. Short clips use the loudest 120 ms."""
    high = band(y, 1650, 0)
    power = np.sum(band(y, 59, 0) ** 2 + 1.52 * high ** 2, axis=0)
    n = round(.12 * SR)
    if short and len(power) > n:
        integral = np.cumsum(power, dtype=np.float64)
        return np.sqrt((integral[n:] - integral[:-n]).max() / n)
    return np.sqrt(power.mean())


def master(mix, target, short=False):
    y = mix.render()
    y *= db(target) / max(1e-7, weight(y, short))
    # A smooth knee keeps the point of a mallet stroke without boosting the tail.
    knee = .50
    over = np.maximum(0, abs(y) - knee)
    y = np.sign(y) * (np.minimum(knee, abs(y)) + .34 * np.tanh(over / .34))
    assert np.isfinite(y).all() and .0001 < rms(y) < .32
    return y


def export(name, mix, target=-20, rate=100, short=False):
    y = master(mix, target, short)
    output = ROOT / 'assets' / (name + '.ogg')
    output.parent.mkdir(parents=True, exist_ok=True)
    if mix.loop:
        # Reserve real music on both sides to hide codec warm-up at loop points.
        k = round(GUARD * SR)
        y = np.concatenate([y[:, -k:], y, y[:, :k]], axis=1)
    cmd = [FFMPEG, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2',
           '-i', 'pipe:0', '-ar', '48000', '-c:a', 'libopus', '-b:a', f'{rate}k',
           '-application', 'audio', '-vbr', 'on', '-fflags', '+bitexact', '-flags:a',
           '+bitexact', '-map_metadata', '-1', str(output)]
    subprocess.run(cmd, input=y.T.astype('<f4').tobytes(), check=True)
    print(f"{name:24} {mix.n / SR:7.3f}s   peak {20*np.log10(abs(y).max()):5.1f} dBFS"
          f"  {output.stat().st_size // 1024:4} KiB", flush=True)
