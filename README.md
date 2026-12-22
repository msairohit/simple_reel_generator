# MindFuel Lab — Reel Studio

A **100% free, local hybrid Instagram Reels & YouTube Shorts generator** built with **Remotion**, **`edge-tts`** (free neural voiceover), and **FFmpeg**.  
Designed for **MindFuel Lab** — starting with **117 curated unique-answer riddles**, ready to expand into mental math and spot-the-difference later.

- **YouTube:** https://www.youtube.com/@themindfuel_lab
- **Instagram:** https://www.instagram.com/themindfuel.lab/
- **Email:** `hello.themindfuellab@gmail.com`

> See [HOW_IT_WORKS.md](HOW_IT_WORKS.md) for the full architecture breakdown (local vs. internet, no API keys needed, timing flow, and when you need Antigravity).

---

## Quick Start

From the project root directory:

```powershell
npm run ui
```

Then open **http://localhost:3333** in your browser.

---

## Setting Up on a New System (After `git clone`)

### 1. Prerequisites
Install these three free tools once on the new machine:
- **Node.js** (v18+ recommended; project built on v22.15.0) — https://nodejs.org
- **Python** (3.9+) — https://www.python.org
- **FFmpeg** (must be available in `PATH`) — https://ffmpeg.org (on Windows: `winget install Gyan.FFmpeg`)

Verify all three work in a new terminal:
```powershell
node -v
python --version
ffmpeg -version
```

### 2. Clone the Repository
```powershell
git clone <your-repo-url>
cd <repo-folder>
```

### 3. Install Node Dependencies (Remotion, React, Fonts)
```powershell
npm install
```

### 4. Create Python Virtual Environment & Install `edge-tts`
On **Windows (PowerShell)**:
```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```
*(Uses `requirements.txt` with `aiohttp==3.10.11` pinned for Python 3.9 compatibility.)*

*(On macOS/Linux: `python3 -m venv .venv && .venv/bin/pip install -r requirements.txt`.)*

### 5. Check Included Assets (Already Tracked in Git)
No extra downloads needed — these are already in the repo:
- `data/riddles.json` (117 curated riddles) & `data/generations.json`
- `public/backgrounds/` (all theme backgrounds)
- `public/voice-previews/` (all 12 cached voice previews)
- `public/sfx/` (`tick.wav` and `reveal.wav` — regenerate anytime with `.\.venv\Scripts\python.exe scripts/generate-sfx.py`)
- `assets/` (`MindFuel Lab` logos & cover banner)

### 6. Verify TypeScript & Start the Studio UI
```powershell
npm run typecheck
npm run ui
```
Open **http://localhost:3333** in your browser.

### 7. First Render Note
On the **very first** video render on a new PC, Remotion automatically downloads its local **Headless Chrome Shell** (~130 MB) into `.remotion/` / cache. After that, all subsequent renders reuse it offline.

*(Previously rendered `.mp4` files in `output/` are excluded from Git — back them up separately to Google Drive or another folder if you want to keep old renders across machines.)*

---

## How the Studio UI Workflow Works

1. **Choose a Riddle (Left panel)**
   - Defaults to **Unused only** so you don't repeat content.
   - Filter by category (`mystery`, `logic`, `nature`, `everyday`, `wordplay`, `mind`) or search.
   - Selecting a riddle shows its preview **only if a video has already been generated for that riddle**.

2. **Select a Theme / Background (Middle panel)**
   - Visual thumbnails for all 7 themes:
     - **Bright Idea** — torn yellow paper + hand-drawn lightbulb
     - **Puzzle Blue** — blue flat-lay + white puzzle pieces
     - **Dream Dice** — sunny 3D dice canyon
     - **Mono Mystery** — black & white `?` card portrait
     - **Orange Confusion** — 3D white thinker + glossy orange `?` marks
     - **Neon Quiz** — animated deep navy, cyan & violet gradient
     - **Cinematic Hybrid** — weekend special full-bleed spoiler-free scene (`mystery-sample.jpg`)

3. **Customize Copy, Voice & Timer**
   - Edit **Brand Name**, **Handle**, **Hook**, **Riddle**, **Hint**, and **Answer** (edits apply *only* to the new video copy — `data/riddles.json` is never modified).
   - Pick from **12 free `edge-tts` voices** (US, UK, India, Australia, Canada) and click **🔊 Play** — all 12 sample clips are pre-cached locally in `public/voice-previews/` for instant playback.
   - **Countdown Timer after riddle (seconds)** controls how long the countdown waits *after* the voiceover finishes reading the riddle (`4s–20s`, default `12s`). Total video length is always dynamic based on the riddle audio length + this countdown.
   - Check **Silent preview** to skip voiceover for quick test renders.

4. **Generate, Review & Revise (Without Losing Old Videos)**
   - Click **Generate New Video Version**. Every render creates a **new timestamped `.mp4`** in `output/` (e.g. `riddle-002_v1_puzzle-blue_....mp4`, `riddle-002_v2_...mp4`).
   - **Nothing is overwritten or deleted.**
   - Watch the video right inside the **Preview & Review** panel (Right panel).
   - Leave a **comment**, then click **Copy to Edit & Re-generate** to clone that version's settings into a **new copy**, make your edits, and generate `v2`, `v3`, etc.
   - Use **Copy Note for AI** if you want to paste layout/animation feedback to Antigravity.

---

## Project Structure

```text
content creation/
├── data/
│   ├── riddles.json             # 117 deduplicated, unique-answer riddles
│   ├── riddles_all_unique.json  # Backup of all 298 unique riddle texts
│   └── generations.json         # Version history, metadata & review comments
├── output/                      # All rendered .mp4 videos (preserved per version)
├── public/
│   ├── backgrounds/             # Your theme background images
│   ├── sfx/                     # Synthesized tick.wav & reveal.wav
│   ├── audio/                   # Cached voiceover clips per riddle
│   └── voice-previews/          # Cached 1-sentence voice preview clips
├── scripts/
│   ├── prepare-riddles.mjs      # Deduplicates & categorizes riddles.js -> riddles.json
│   ├── generate-sfx.py          # Generates tick.wav and reveal.wav
│   ├── generate-tts.py          # Calls edge-tts to synthesize voiceover + duration
│   ├── render-reel.mjs          # Renders a single Reel via Remotion
│   └── studio-server.mjs        # Local web server powering the Studio UI
├── src/
│   ├── themes.ts                # Theme definitions & spoiler-free color palettes
│   ├── types.ts                 # Shared TypeScript types
│   ├── Root.tsx                 # Remotion compositions (all 7 themes)
│   └── components/              # BrainGymReel, DynamicBackground, CountdownBar
└── ui/
    └── index.html               # Single-page MindFuel Lab Reel Studio interface
```

---

## Useful Commands

| Command | What it does |
| :--- | :--- |
| `npm run ui` | Starts the Studio UI at `http://localhost:3333` |
| `npm run studio` | Opens Remotion Studio to inspect/tweak theme animations live |
| `npm run typecheck` | Checks TypeScript types across `src/` |
| `npm run prepare-data` | Re-runs deduplication from the source `riddles.js` |
| `node scripts/render-reel.mjs --id riddle-002 --theme puzzle-blue` | CLI render for a single Reel |
| `node scripts/render-reel.mjs --id riddle-002 --theme cinematic-hybrid --bg path/to/scene.jpg` | Weekend cinematic Reel with a custom spoiler-free image |

---

## Weekly Workflow Tip (Hybrid Model)

- **Weekdays (5 Reels/week):** Pick unused riddles and rotate between your normal themes (`Bright Idea`, `Puzzle Blue`, `Dream Dice`, `Mono Mystery`, `Orange Confusion`, `Neon Quiz`).
- **Weekend (1 Cinematic Reel/week):** Select **`Cinematic Hybrid`** in the Studio UI, click **Copy Safe Prompt**, generate 1 spoiler-free moody image (in Antigravity or any free image tool — no API key needed), **Upload** it right inside the UI, and render. *(See [HOW_IT_WORKS.md](HOW_IT_WORKS.md#5-cinematic-hybrid-reels-custom-backgrounds-api-keys--limits) for key/limit details.)*
- Batch-schedule finished `.mp4` files for free using **Meta Business Suite** (and optionally cross-post the exact same files to **YouTube Shorts**).

---

## Troubleshooting

- **`TimeoutError: Timed out after 25000 ms while trying to connect to the browser!`:**
  - Normally Remotion launches its own local Headless Chrome Shell (no personal Chrome debugging needed), but on slower/busy cold starts or after a PC sleep/restart, Chrome can take longer than 25s to attach.
  - `scripts/render-reel.mjs` now passes `--timeout=120000` to prevent premature timeouts.
  - If it still fails, close any stuck `chrome-headless-shell` processes in Task Manager, try enabling `chrome://inspect/#remote-debugging` in Chrome, and retry the render.
- **Voice preview / TTS fails on Python 3.9:** This project uses a local `.venv` with `aiohttp==3.10.11` pinned for Python 3.9.0 compatibility.
- **First render is slow:** Remotion downloads Chrome Headless Shell once on the first render; subsequent renders reuse it.
- **Re-running the server:** If port `3333` is already in use, either close the old process or run with a different port: `$env:PORT=3334; npm run ui`.
