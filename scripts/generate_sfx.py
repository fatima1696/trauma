"""
Procedural Copyright-Safe Cinematic Foley & 90 BPM Psychological Score Generator
(scripts/generate_sfx.py)

Synthesizes crisp 44.1 kHz 16-bit WAV foley stems + a full-length evolving cinematic
cello/sub-pad ambient score (D minor tension -> D major warm dawn resolution at 47.5s)
into audio/sfx/, plus audio/sfx/sfx_manifest.json locked to exact Whisper word timestamps.
"""
import json
import os
import wave
import numpy as np

SR = 44100
PROJECT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SFX_DIR = os.path.join(PROJECT_DIR, "audio", "sfx")
CAPTIONS_PATH = os.path.join(PROJECT_DIR, "captions.json")


def save_wav(filename: str, samples: np.ndarray):
    os.makedirs(SFX_DIR, exist_ok=True)
    path = os.path.join(SFX_DIR, filename)
    peak = float(np.max(np.abs(samples))) if len(samples) else 1.0
    if peak > 0.98:
        samples = samples / peak * 0.95
    pcm = np.clip(samples * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    return path


def lowpass_moving_avg(x: np.ndarray, win: int) -> np.ndarray:
    if win <= 1:
        return x
    kernel = np.ones(win, dtype=np.float32) / float(win)
    return np.convolve(x, kernel, mode="same")


def gen_cafe_clink() -> np.ndarray:
    """Subtle ceramic/glass clink off-screen that triggers Maya's head turn in Shot 1."""
    dur = 0.55
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = (
        0.50 * np.sin(2 * np.pi * 2180 * t) * np.exp(-t * 14)
        + 0.32 * np.sin(2 * np.pi * 3410 * t) * np.exp(-t * 22)
        + 0.18 * np.sin(2 * np.pi * 1420 * t) * np.exp(-t * 11)
    )
    sig[:60] *= np.linspace(0, 1, 60)
    return sig * 0.65


def gen_radar_ping() -> np.ndarray:
    """Warm resonant perceptual awareness pulse."""
    dur = 0.9
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = (
        0.55 * np.sin(2 * np.pi * 587.33 * t) * np.exp(-t * 4.2)
        + 0.30 * np.sin(2 * np.pi * 880.0 * t) * np.exp(-t * 5.8)
        + 0.15 * np.sin(2 * np.pi * 1174.66 * t) * np.exp(-t * 7.5)
    )
    sig[:180] *= np.linspace(0, 1, 180)
    return sig * 0.62


def gen_whoosh_deep() -> np.ndarray:
    """Filtered dark cinematic camera transition whoosh."""
    dur = 0.62
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(42)
    noise = rng.standard_normal(n).astype(np.float32)
    smooth = lowpass_moving_avg(noise, 42)
    env = np.sin(np.pi * (t / dur)) ** 2.1
    sub = 0.35 * np.sin(2 * np.pi * (65 + 75 * (t / dur)) * t) * env
    return (smooth * env * 1.9 + sub) * 0.68


def gen_pop_forensic() -> np.ndarray:
    """Clean tactile UI lock-on tick for micro-expression / behavior reticles."""
    dur = 0.18
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 720 + 420 * np.exp(-t * 45)
    sig = np.sin(2 * np.pi * freq * t) * np.exp(-t * 28)
    sig[:30] *= np.linspace(0, 1, 30)
    return sig * 0.58


def gen_cord_snap() -> np.ndarray:
    """Crisp taut string snap when Maya severs manipulation threads in Shot 3."""
    dur = 0.38
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(108)
    transient = lowpass_moving_avg(rng.standard_normal(n).astype(np.float32), 8) * np.exp(-t * 48)
    twang = np.sin(2 * np.pi * (340 - 130 * (t / dur)) * t) * np.exp(-t * 14)
    return (0.55 * transient + 0.55 * twang) * 0.72


def gen_vertigo_riser() -> np.ndarray:
    """Low sub-bass dolly-zoom pull + heartbeat thump on 'survival response' (Shot 4B)."""
    dur = 1.45
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f_sweep = 48 + 92 * ((t / dur) ** 1.8)
    phase = 2 * np.pi * np.cumsum(f_sweep) / SR
    riser = np.sin(phase) * np.sin(np.pi * (t / dur)) ** 1.3
    # Double lub-dub heartbeat at peak
    hb1 = np.exp(-((t - 0.82) ** 2) / 0.0018) * np.sin(2 * np.pi * 56 * t)
    hb2 = np.exp(-((t - 1.04) ** 2) / 0.0022) * np.sin(2 * np.pi * 49 * t) * 0.8
    return (0.52 * riser + 0.75 * (hb1 + hb2)) * 0.78


def gen_clock_freeze() -> np.ndarray:
    """Muted wooden bedroom clock double-tick cutting into eerie silence (Shot 5)."""
    dur = 1.15
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    out = np.zeros(n, dtype=np.float32)
    for hit_t, freq in [(0.02, 1150), (0.68, 920)]:
        idx = int(hit_t * SR)
        ln = min(int(0.09 * SR), n - idx)
        lt = np.linspace(0, ln / SR, ln, endpoint=False)
        tick = np.sin(2 * np.pi * freq * lt) * np.exp(-lt * 65)
        out[idx : idx + ln] += tick * 0.65
    return out


def gen_low_footstep_thud() -> np.ndarray:
    """Muffled heavy hallway floorboard thud ('every shift in energy', Shot 5)."""
    dur = 0.65
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    thud = np.sin(2 * np.pi * (62 * np.exp(-t * 4.5) + 28) * t) * np.exp(-t * 8.5)
    thud[:120] *= np.linspace(0, 1, 120)
    return thud * 0.75


def gen_armor_drop() -> np.ndarray:
    """Grounded metallic unclasp + warm cushioned floor settle when Maya drops old armor (Shot 7)."""
    dur = 0.75
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    unclasp = (
        0.35 * np.sin(2 * np.pi * 1640 * t) * np.exp(-t * 36)
        + 0.25 * np.sin(2 * np.pi * 2420 * t) * np.exp(-t * 44)
    )
    settle_t = np.maximum(0, t - 0.24)
    settle_mask = (t >= 0.24).astype(np.float32)
    settle = settle_mask * np.sin(2 * np.pi * 78 * settle_t) * np.exp(-settle_t * 11) * 0.7
    return (unclasp + settle) * 0.7


def gen_healing_chime() -> np.ndarray:
    """Warm D-major ninth harmonic shimmer as Prefrontal Cortex calms Old Fear (Shot 8)."""
    dur = 2.2
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freqs = [293.66, 369.99, 440.0, 587.33, 659.25]  # D4, F#4, A4, D5, E5
    sig = np.zeros_like(t)
    for i, f in enumerate(freqs):
        delay = i * 0.055
        mt = np.maximum(0, t - delay)
        mask = (t >= delay).astype(np.float32)
        sig += mask * (0.28 / (1 + i * 0.22)) * np.sin(2 * np.pi * f * mt) * np.exp(-mt * 1.65)
    sig[:400] *= np.linspace(0, 1, 400)
    return sig * 0.72


def gen_ambient_score(duration_sec: float) -> np.ndarray:
    """
    90 BPM evolving dark-cinematic cello/warm-analog pad score:
    - 0.0s -> 47.4s: Moody, intimate D-minor / Bb-maj7 / G-minor documentary pulse
    - 47.4s -> end: Held stillness breath -> warm D-major / G-maj7 golden dawn resolution!
    """
    n = int(SR * (duration_sec + 0.5))
    t = np.linspace(0, duration_sec + 0.5, n, endpoint=False)

    # Subtle 90 BPM (1.5 Hz, period 0.6667s) low pulse envelope during middle act (7s..46.8s)
    pulse_env = np.clip((t - 6.5) / 3.0, 0, 1) * np.clip((47.2 - t) / 1.2, 0, 1)
    beat_wave = 0.5 + 0.5 * np.sin(2 * np.pi * 1.5 * t - np.pi / 2)
    heartbeat_sub = pulse_env * (beat_wave ** 4) * np.sin(2 * np.pi * 55.0 * t) * 0.24

    # Phase 1 minor progression (0 .. 48.2s): D2 (73.42), A2 (110.0), F3 (174.61), C4 (261.63)
    minor_mask = np.clip((48.6 - t) / 2.2, 0, 1)
    lfo1 = 0.85 + 0.15 * np.sin(2 * np.pi * 0.16 * t)
    minor_pad = (
        0.42 * np.sin(2 * np.pi * 73.42 * t)
        + 0.30 * np.sin(2 * np.pi * 110.00 * t)
        + 0.20 * np.sin(2 * np.pi * 174.61 * t + 0.4 * np.sin(2 * np.pi * 0.11 * t))
        + 0.12 * np.sin(2 * np.pi * 261.63 * t)
    ) * minor_mask * lfo1

    # Phase 2 major dawn resolution (47.8s .. end): D2 (73.42), A2 (110.0), F#3 (185.00), E4 (329.63)
    major_mask = np.clip((t - 47.6) / 2.4, 0, 1)
    lfo2 = 0.88 + 0.12 * np.sin(2 * np.pi * 0.19 * t)
    major_pad = (
        0.44 * np.sin(2 * np.pi * 73.42 * t)
        + 0.32 * np.sin(2 * np.pi * 110.00 * t)
        + 0.24 * np.sin(2 * np.pi * 185.00 * t)
        + 0.15 * np.sin(2 * np.pi * 293.66 * t)
        + 0.10 * np.sin(2 * np.pi * 329.63 * t)
    ) * major_mask * lfo2

    out = (minor_pad + major_pad + heartbeat_sub).astype(np.float32)

    # Smooth fade-in (0.8s) and clean tail fade-out (1.4s)
    fi = min(int(0.8 * SR), n // 4)
    fo = min(int(1.4 * SR), n // 4)
    out[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)
    out[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)
    return out[: int(SR * duration_sec)] * 0.72


def main():
    with open(CAPTIONS_PATH, "r", encoding="utf-8") as f:
        cap = json.load(f)
    duration = float(cap["duration"])

    save_wav("cafe_clink.wav", gen_cafe_clink())
    save_wav("radar_ping.wav", gen_radar_ping())
    save_wav("whoosh_deep.wav", gen_whoosh_deep())
    save_wav("pop_forensic.wav", gen_pop_forensic())
    save_wav("cord_snap.wav", gen_cord_snap())
    save_wav("vertigo_riser.wav", gen_vertigo_riser())
    save_wav("clock_freeze.wav", gen_clock_freeze())
    save_wav("low_footstep_thud.wav", gen_low_footstep_thud())
    save_wav("armor_drop.wav", gen_armor_drop())
    save_wav("healing_chime.wav", gen_healing_chime())
    save_wav("ambient_pad.wav", gen_ambient_score(duration))

    # Word-locked cinematic foley cues matching exact Whisper timings & shot cuts
    cues = [
        {"time": 2.42, "file": "cafe_clink.wav", "gainDb": -14.5, "note": "Off-screen cafe glass clink triggers Maya's eye saccade & head turn"},
        {"time": 4.90, "file": "radar_ping.wav", "gainDb": -15.0, "note": "'extreme sense of awareness' sensory radar rings"},
        {"time": 6.95, "file": "whoosh_deep.wav", "gainDb": -16.0, "note": "Cut to Shot 2 OTS micro-expression scan"},
        {"time": 9.40, "file": "pop_forensic.wav", "gainDb": -15.5, "note": "'tone' vocal pitch drop callout"},
        {"time": 10.45, "file": "pop_forensic.wav", "gainDb": -15.0, "note": "'facial expressions' mouth-corner micro-twitch reticle"},
        {"time": 11.75, "file": "pop_forensic.wav", "gainDb": -15.5, "note": "'behavior' under-table finger tap & shoe pivot tilt"},
        {"time": 13.75, "file": "whoosh_deep.wav", "gainDb": -16.0, "note": "Pillar wipe into Shot 3 manipulation & prediction"},
        {"time": 17.15, "file": "cord_snap.wav", "gainDb": -13.5, "note": "'spot manipulation quickly' Maya severs crimson puppeteer threads"},
        {"time": 19.20, "file": "radar_ping.wav", "gainDb": -16.0, "note": "'predict outcomes' ghostly domino trajectory"},
        {"time": 21.18, "file": "whoosh_deep.wav", "gainDb": -16.5, "note": "Transition into Shot 4 sixth-sense halo"},
        {"time": 25.35, "file": "vertigo_riser.wav", "gainDb": -13.5, "note": "'But it's actually a survival response' Dolly-Zoom + Amygdala X-ray"},
        {"time": 28.10, "file": "whoosh_deep.wav", "gainDb": -16.0, "note": "Flashback cut to Shot 5 childhood doorway"},
        {"time": 34.45, "file": "clock_freeze.wav", "gainDb": -14.5, "note": "'every silence' clock tick freezes"},
        {"time": 35.72, "file": "low_footstep_thud.wav", "gainDb": -13.5, "note": "'every shift in energy' hallway shadow & floorboard thud"},
        {"time": 37.22, "file": "whoosh_deep.wav", "gainDb": -16.5, "note": "Cut to Shot 6A 2:14 AM exhaustion"},
        {"time": 43.00, "file": "whoosh_deep.wav", "gainDb": -16.5, "note": "Cut to Shot 6B walking past coworkers"},
        {"time": 43.95, "file": "pop_forensic.wav", "gainDb": -16.0, "note": "'question people's intentions' bracket"},
        {"time": 50.35, "file": "armor_drop.wav", "gainDb": -14.0, "note": "'protected you in the past' unclasping & setting down iron forearm armor"},
        {"time": 54.05, "file": "healing_chime.wav", "gainDb": -14.5, "note": "'Healing begins' golden-hour dawn & PFC regulation"},
        {"time": 57.40, "file": "radar_ping.wav", "gainDb": -16.5, "note": "'real danger and old fear' final clarity settle"},
    ]

    manifest_path = os.path.join(SFX_DIR, "sfx_manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(
            {
                "ambientPad": {"file": "ambient_pad.wav", "gainDb": -25.5},
                "voiceoverGainDb": 0.0,
                "cues": cues,
            },
            f,
            indent=2,
        )

    print(f"[sfx] Generated 11 WAV stems + {len(cues)} word-locked foley cues -> {SFX_DIR}")


if __name__ == "__main__":
    main()
