"""
Extract exact word-level timestamps from audio/voiceover.mp3 using faster-whisper
and group into crisp, balanced 2-4 word top-third phrases in captions.json.
"""
import argparse
import json
import os
import subprocess
from faster_whisper import WhisperModel


def measure_duration(audio_path: str) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            audio_path,
        ],
        text=True,
    ).strip()
    return float(out)


def group_into_phrases(words, max_words=3, pause_split=0.34):
    phrases = []
    cur = []
    for w in words:
        if cur:
            gap = w["start"] - cur[-1]["end"]
            prev_txt = cur[-1]["word"]
            ends_punct = prev_txt.endswith((".", "?", "!", ":", ";", ","))
            if len(cur) >= max_words or gap >= pause_split or (ends_punct and len(cur) >= 2):
                phrases.append(
                    {
                        "start": round(cur[0]["start"], 3),
                        "end": round(cur[-1]["end"], 3),
                        "text": " ".join(x["word"] for x in cur),
                        "words": cur,
                    }
                )
                cur = []
        cur.append(w)

    if cur:
        phrases.append(
            {
                "start": round(cur[0]["start"], 3),
                "end": round(cur[-1]["end"], 3),
                "text": " ".join(x["word"] for x in cur),
                "words": cur,
            }
        )

    # Smooth micro-gaps (< 0.14s) inside contiguous speech so captions don't strobe
    for i in range(len(phrases) - 1):
        gap = phrases[i + 1]["start"] - phrases[i]["end"]
        if 0 < gap < 0.14:
            phrases[i]["end"] = round(phrases[i + 1]["start"] - 0.02, 3)

    return phrases


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--audio", default="audio/voiceover.mp3")
    parser.add_argument("--output", default="captions.json")
    parser.add_argument("--model", default="base")
    args = parser.parse_args()

    duration = measure_duration(args.audio)

    # Prefer cached local small.en if available and --model is default, else requested model
    model_name = args.model
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    segments, _ = model.transcribe(args.audio, word_timestamps=True, language="en")

    words = []
    for seg in segments:
        if not seg.words:
            continue
        for w in seg.words:
            token = w.word.strip()
            if not token:
                continue
            words.append(
                {
                    "word": token,
                    "start": round(float(w.start), 3),
                    "end": round(float(w.end), 3),
                }
            )

    phrases = group_into_phrases(words, max_words=3)
    payload = {
        "duration": round(duration, 4),
        "fps": 30,
        "totalFrames": int(round(duration * 30)),
        "wordCount": len(words),
        "phraseCount": len(phrases),
        "words": words,
        "phrases": phrases,
    }

    with open(args.output, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)

    print(
        f"[captions] Extracted {len(words)} words across {len(phrases)} phrases "
        f"(audio duration: {duration:.4f}s) -> {args.output}"
    )


if __name__ == "__main__":
    main()
