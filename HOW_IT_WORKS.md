# How MindFuel Lab Reel Studio Works

This project runs **almost completely locally on your PC** with **no API keys, no paid tools, and no AI credits required** to generate your daily/weekly riddle Reels.

---

## 1. Local vs. Internet Breakdown

| Component | Where it runs | Needs internet? | API key / Cost |
| :--- | :--- | :--- | :--- |
| **Riddles & version history** (`data/riddles.json`, `data/generations.json`) | 100% local | No | Free |
| **Theme backgrounds** (`public/backgrounds/`) | 100% local | No | Free |
| **Sound effects** (`public/sfx/tick.wav`, `reveal.wav`) | 100% local (synthesized in Python) | No | Free |
| **Cached voice previews** (`public/voice-previews/*.mp3`) | 100% local after download | No (already cached) | Free |
| **Voiceover generation** (`edge-tts` → `riddle.mp3`, `hint.mp3`, `answer.mp3`) | Free Microsoft Edge TTS | **Yes** | **No key / Free** |
| **Google Fonts** (`Inter`, `Space Grotesk`, `Playfair Display`) | `@remotion/google-fonts` | **Yes** | **No key / Free** |
| **Video rendering** (Remotion + Headless Chrome + FFmpeg → `.mp4`) | 100% local on your PC | No | Free |

> **Tip:** Even if you're offline, turning on **Silent preview** in the UI skips `edge-tts` voiceover so you can still test themes and layouts locally.

---

## 2. What Happens When You Click "Generate New Video Version"

```mermaid
flowchart TD
    A["Studio UI (http://localhost:3333)"] --> B["POST /api/generate\nscripts/studio-server.mjs"]
    B --> C["Create new version record in data/generations.json\n(never overwrites old videos)"]
    C --> D["Generate voiceover MP3s via edge-tts\nscripts/generate-tts.py"]
    D --> E["Measure exact durations with ffprobe"]
    E --> F["Compute exact frame timings\n(voiceover + countdown timer + answer reveal)"]
    F --> G["Render 1080×1920 @ 30fps via Remotion\n(scripts/render-reel.mjs)"]
    G --> H["Encode final .mp4 with FFmpeg into output/"]
    H --> I["Preview & review right inside the Studio UI"]
```

### Detailed Step-by-Step
1. **`scripts/studio-server.mjs`** saves a new version entry (`v1`, `v2`, `v3`, …) in `data/generations.json` and creates a temporary override JSON with your edited copy (`hook`, `riddle`, `hint`, `answer`). Your original `data/riddles.json` is **never modified**.
2. **`scripts/generate-tts.py`** calls free **`edge-tts`** (Microsoft neural voices) using the local `.venv` Python environment to generate `riddle.mp3`, `hint.mp3`, and `answer.mp3`, then reads their exact duration via `ffprobe`.
3. **`scripts/render-reel.mjs`** calculates dynamic frame timings:
   - **Intro + Hook:** ~0.6s before voiceover begins
   - **Riddle Reading:** **Always dynamic** — matches the exact length of `riddle.mp3`
   - **Countdown Timer:** Waits the exact number of seconds you entered in the UI (**default `12s`**, editable `4–20s`)
   - **Hint Reveal:** Automatically slides in midway through the countdown
   - **Answer Reveal:** Plays the reveal chime + `answer.mp3` with a smooth hold at the end
4. **Remotion** runs a local Headless Chrome instance to draw every frame with your chosen theme, background image, animated card, progress bar, dust motes, voiceover, clock ticks, and reveal chime.
5. **FFmpeg** encodes the finished H.264 `.mp4` into `output/` using a **unique timestamped filename** (e.g., `riddle-002_v1_puzzle-blue_2026-12-22T16-15-00.mp4`).
6. The Studio UI automatically detects completion and loads the new video into the built-in player.

---

## 3. Version Preservation & Revision Loop

- Every video generated is kept forever in `output/` — **nothing is ever overwritten or deleted**.
- Comments you leave on a version are saved in `data/generations.json`.
- Clicking **Copy to Edit & Re-generate** clones that version's settings and text into a **new copy** (`v2`, `v3`, …) so you can tweak the theme, voice, countdown timer, or wording and compare results side by side.
- Use **Copy Note for AI** if you want to paste your feedback into Antigravity for visual/layout changes.

---

## 4. When Do You Need Antigravity vs. Not?

**You do NOT need Antigravity open** for:
- Running `npm run ui`
- Picking unused riddles, previewing the 12 cached local voices, generating videos, reviewing them, and creating revisions
- Batch-scheduling finished `.mp4` files in Meta Business Suite / YouTube Shorts

**Come back to Antigravity when you want to:**
- Redesign templates, typography, animations, or add new themes
- Generate a custom **spoiler-free background image** for a weekend **Cinematic Hybrid** Reel (always describe mood/setting only — never depict or hint at the answer)
- Add new MindFuel Lab formats later (e.g., **mental math** or **spot the difference**)

---

## 5. Cinematic Hybrid Reels (Custom Backgrounds, API Keys & Limits)

You **can** select, customize, and render **`Cinematic Hybrid`** Reels directly from the Studio UI:
- Click the **`Cinematic Hybrid`** theme card in the UI.
- A **Weekend Cinematic Background** panel appears where you can:
  - Pick any image already in `public/backgrounds/`,
  - **Upload** a new PNG/JPG/WEBP directly into `public/backgrounds/`, and
  - Click **Copy Safe Prompt** to grab that riddle's spoiler-free `safeBgPrompt`.

### Do Cinematic Hybrid Reels require API keys? What are the limits?

| Way to create the custom background | API key needed? | Limits / Notes |
| :--- | :--- | :--- |
| **Antigravity built-in image generator** (recommended for 1 weekend Reel/week) | **No** | Subject to your Antigravity account's normal usage limits; no extra setup |
| **Free external image tools / stock sites** (e.g., Gemini, Bing Image Creator, Ideogram, Pexels/Pixabay) | **No** (just upload to UI) | Each site has its own free daily/credit cap |
| **Direct auto-generation inside the Studio UI via external API** (not enabled by default) | **Yes** (paid/rate-limited key) | Only needed if you want zero-click image generation *without* Antigravity |
| **Local open-source model** (Stable Diffusion / Flux on your PC) | **No** | Needs a strong GPU and large model downloads |

**Spoiler-free rule:** In `data/riddles.json`, every riddle includes a `safeBgPrompt` tied to its **category/mood** (`mystery`, `logic`, `nature`, `everyday`, `wordplay`, `mind`) rather than its answer. This keeps weekend cinematic backgrounds visually engaging without ever spoiling the riddle before the reveal.

---

## 6. Troubleshooting Notes

- **Browser connection timeout (`Timed out after 25000 ms while trying to connect to the browser!`):** Remotion uses its own Headless Chrome Shell, which can occasionally take longer than 25s on cold start or under heavy CPU/antivirus load. `scripts/render-reel.mjs` passes `--timeout=120000` to give it ample time. If it persists, close any stuck `chrome-headless-shell` processes, enable `chrome://inspect/#remote-debugging` in Chrome as a fallback, and retry.

---

## 7. Related Docs

- [README.md](README.md) — Quick start, project structure, commands, and troubleshooting
