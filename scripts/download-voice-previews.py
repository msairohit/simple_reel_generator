import asyncio
import os
import edge_tts

OUT_DIR = os.path.join("public", "voice-previews")
SAMPLE_TEXT = (
    "Can you solve today's brain teaser before time runs out? Pause if you need to!"
)

VOICES = [
    "en-US-AndrewNeural",
    "en-US-AvaNeural",
    "en-US-BrianNeural",
    "en-US-EmmaNeural",
    "en-US-ChristopherNeural",
    "en-US-AriaNeural",
    "en-GB-RyanNeural",
    "en-GB-SoniaNeural",
    "en-IN-PrabhatNeural",
    "en-IN-NeerjaNeural",
    "en-AU-WilliamNeural",
    "en-CA-LiamNeural",
]


async def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    for voice in VOICES:
        out_path = os.path.join(OUT_DIR, f"{voice}.mp3")
        if os.path.exists(out_path) and os.path.getsize(out_path) > 500:
            print(f"[cached] {voice}.mp3")
            continue
        try:
            await edge_tts.Communicate(SAMPLE_TEXT, voice, rate="+4%").save(out_path)
            print(f"[saved]  {voice}.mp3 ({os.path.getsize(out_path)} bytes)")
        except Exception as e:
            print(f"[failed] {voice}: {e}")


if __name__ == "__main__":
    asyncio.run(main())
