import argparse
import asyncio
import json
import os
import subprocess
import sys

import edge_tts


def get_duration(file_path):
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        file_path,
    ]
    out = subprocess.check_output(cmd, text=True).strip()
    return float(out)


async def synth(text, voice, rate, out_path):
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate)
    await communicate.save(out_path)


async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--riddle", required=True)
    parser.add_argument("--hint", default="")
    parser.add_argument("--answer", required=True)
    parser.add_argument("--voice", default="en-US-AndrewNeural")
    parser.add_argument("--rate", default="+4%")
    parser.add_argument("--out-dir", required=True)
    args = parser.parse_args()

    os.makedirs(args.out_dir, exist_ok=True)

    riddle_mp3 = os.path.join(args.out_dir, "riddle.mp3")
    answer_mp3 = os.path.join(args.out_dir, "answer.mp3")
    hint_mp3 = os.path.join(args.out_dir, "hint.mp3")

    await synth(args.riddle, args.voice, args.rate, riddle_mp3)
    await synth(f"The answer is: {args.answer}!", args.voice, args.rate, answer_mp3)

    result = {
        "riddleAudio": riddle_mp3,
        "riddleDuration": get_duration(riddle_mp3),
        "answerAudio": answer_mp3,
        "answerDuration": get_duration(answer_mp3),
        "hintAudio": None,
        "hintDuration": 0.0,
    }

    if args.hint.strip():
        await synth(f"Hint: {args.hint}", args.voice, args.rate, hint_mp3)
        result["hintAudio"] = hint_mp3
        result["hintDuration"] = get_duration(hint_mp3)

    print(json.dumps(result))


if __name__ == "__main__":
    asyncio.run(main())
