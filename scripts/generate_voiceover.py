"""
Synthesize an authoritative, heavy, deep cinematic baritone voiceover
for 'trauma-awareness-vector' into audio/voiceover.mp3.

Uses a weighted deep-baritone blend of Kokoro v1.0 voices (am_onyx + am_fenrir + bm_george)
with deliberate dramatic pacing, sub-chest resonance mastering, and broadcast compression
so the voice sounds heavy, grounded, and authoritative—never thin, rushed, or plain neutral.
"""
import os
import subprocess
import wave
import numpy as np
from kokoro_onnx import Kokoro

PROJECT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(PROJECT_DIR, "audio")
os.makedirs(AUDIO_DIR, exist_ok=True)

MODEL_PATH = r"C:\Users\user\.faceless-shorts\kokoro\kokoro-v1.0.onnx"
VOICES_PATH = r"C:\Users\user\.faceless-shorts\kokoro\voices-v1.0.bin"

# Script segmented into intentional cinematic phrases with natural dramatic pauses (seconds)
# Matching exact user script word-for-word:
SCRIPT_SEGMENTS = [
    ("Did you know trauma survivors don't just overthink?", 0.48, 0.90),
    ("They often develop an extreme sense of awareness.", 0.55, 0.89),
    ("Their brains notice tiny changes in tone, facial expressions, and behavior that most people miss.", 0.52, 0.91),
    ("They can sense when something feels off, spot manipulation quickly, and often predict outcomes before they happen.", 0.55, 0.91),
    ("It can look like intuition, almost like a sixth sense.", 0.46, 0.90),
    ("But it's actually a survival response.", 0.62, 0.87),
    ("When safety wasn't guaranteed, the brain learned to pay attention to everything:", 0.36, 0.90),
    ("every word, every silence, every shift in energy.", 0.62, 0.87),
    ("The hard part is that constant alertness is exhausting.", 0.48, 0.89),
    ("You struggle to relax, question people's intentions, and wait for something to go wrong.", 0.60, 0.90),
    ("But here's the truth:", 0.40, 0.87),
    ("the skills that protected you in the past don't have to control your future.", 0.58, 0.89),
    ("Healing begins when you learn the difference between real danger and old fear.", 0.45, 0.87),
]


def trim_silence(samples: np.ndarray, sr: int, thresh: float = 0.004) -> np.ndarray:
    abs_s = np.abs(samples)
    idx = np.where(abs_s > thresh)[0]
    if len(idx) == 0:
        return samples
    pad_head = int(0.03 * sr)
    pad_tail = int(0.07 * sr)
    start = max(0, idx[0] - pad_head)
    end = min(len(samples), idx[-1] + pad_tail)
    out = samples[start:end].copy()
    # Smooth 15ms micro-fades to eliminate any zero-crossing click
    fade = min(int(0.015 * sr), len(out) // 4)
    if fade > 1:
        out[:fade] *= np.linspace(0.0, 1.0, fade, dtype=np.float32)
        out[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)
    return out


def main():
    kokoro = Kokoro(MODEL_PATH, VOICES_PATH)

    # Build an authoritative, heavy, resonant baritone voice embedding:
    # am_onyx (deep resonant chest bass) + am_fenrir (gravelly authoritative weight) + bm_george (gravitas & crisp diction)
    v_onyx = kokoro.get_voice_style("am_onyx")
    v_fenrir = kokoro.get_voice_style("am_fenrir")
    v_george = kokoro.get_voice_style("bm_george")
    heavy_authority_voice = (0.52 * v_onyx + 0.30 * v_fenrir + 0.18 * v_george).astype(np.float32)

    chunks = []
    sr = 24000
    # Slight 0.14s lead-in breath room so frame 0 opens cleanly
    chunks.append(np.zeros(int(0.14 * sr), dtype=np.float32))

    for text, pause_sec, speed in SCRIPT_SEGMENTS:
        samples, sr = kokoro.create(text, voice=heavy_authority_voice, speed=speed, lang="en-us")
        trimmed = trim_silence(samples.astype(np.float32), sr)
        chunks.append(trimmed)
        chunks.append(np.zeros(int(pause_sec * sr), dtype=np.float32))

    full_audio = np.concatenate(chunks)
    peak = np.max(np.abs(full_audio))
    if peak > 0:
        full_audio = full_audio / peak * 0.92

    raw_wav = os.path.join(AUDIO_DIR, "raw_vo.wav")
    pcm16 = np.clip(full_audio * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(raw_wav, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm16.tobytes())

    out_mp3 = os.path.join(AUDIO_DIR, "voiceover.mp3")

    # Broadcast heavy-baritone mastering chain via FFmpeg:
    # 1. Subtle -1.35 semitone pitch drop (asetrate=24000*0.925,aresample=44100,atempo=1/0.925) for true deep cinema chest weight
    # 2. High-pass at 55 Hz to remove mud while boosting 105 Hz warm chest resonance (+4.2 dB) & 180 Hz body (+2.0 dB)
    # 3. Slight scoop at 420 Hz (-1.8 dB) to prevent boxiness + crisp 3.1 kHz authority presence (+2.2 dB)
    # 4. Studio compressor + clean limiter so every quiet inflection carries commanding weight
    pitch_factor = 0.925  # ~ -1.35 semitones deeper baritone gravitas
    tempo_comp = 1.0 / pitch_factor
    af_chain = (
        f"asetrate={int(sr * pitch_factor)},"
        f"aresample=44100,"
        f"atempo={tempo_comp:.5f},"
        "highpass=f=55,"
        "equalizer=f=105:t=q:w=1.1:g=4.2,"
        "equalizer=f=185:t=q:w=1.3:g=2.0,"
        "equalizer=f=420:t=q:w=1.5:g=-1.8,"
        "equalizer=f=3100:t=q:w=1.2:g=2.2,"
        "acompressor=threshold=-19dB:ratio=3.2:attack=12:release=140:makeup=3.5dB,"
        "alimiter=limit=0.93"
    )

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            raw_wav,
            "-af",
            af_chain,
            "-c:a",
            "libmp3lame",
            "-b:a",
            "192k",
            out_mp3,
        ],
        check=True,
    )

    if os.path.exists(raw_wav):
        os.remove(raw_wav)

    probe = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            out_mp3,
        ],
        text=True,
    ).strip()
    print(f"[voiceover] Saved authoritative heavy voiceover -> {out_mp3} (duration: {float(probe):.4f}s)")


if __name__ == "__main__":
    main()
