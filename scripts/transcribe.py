"""Word-level transcription with mlx-whisper.

Usage: python3 scripts/transcribe.py <audio.wav> <model> <out.json>
Writes {"text": str, "words": [{"w", "start", "end", "conf"}], "model": str}.
"""
import json
import sys

import mlx_whisper

# Whisper tends to drop disfluencies. Priming it with them keeps "um"/"uh" in the transcript,
# which the cut step needs in order to remove them.
FILLER_PROMPT = "Um, so, uh, I mean, like, you know, I was, I was gonna say, hmm, okay."


def main() -> None:
    audio, model, out = sys.argv[1], sys.argv[2], sys.argv[3]
    result = mlx_whisper.transcribe(
        audio,
        path_or_hf_repo=model,
        word_timestamps=True,
        initial_prompt=FILLER_PROMPT,
        condition_on_previous_text=False,
    )
    words = []
    for seg in result.get("segments", []):
        for w in seg.get("words", []):
            text = w["word"].strip()
            if not text:
                continue
            words.append({
                "w": text,
                "start": round(float(w["start"]), 3),
                "end": round(float(w["end"]), 3),
                "conf": round(float(w.get("probability", 1.0)), 3),
            })
    with open(out, "w") as f:
        json.dump({"text": result.get("text", "").strip(), "words": words, "model": model}, f)


if __name__ == "__main__":
    main()
