import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const FPS = 30;
const COMP_MAP = {
  "bright-idea": "BrightIdea",
  "puzzle-blue": "PuzzleBlue",
  "dream-dice": "DreamDice",
  "mono-mystery": "MonoMystery",
  "orange-confusion": "OrangeConfusion",
  "neon-cyber": "NeonCyber",
  "cinematic-hybrid": "CinematicHybrid",
};

function computeAutoTimerSeconds(riddleText) {
  const len = String(riddleText || "").trim().length;
  if (len < 70) return 6;
  if (len < 130) return 8;
  if (len < 190) return 10;
  return 12;
}

function parseArgs() {
  const args = process.argv.slice(2);
  const opts = {
    id: "riddle-001",
    theme: "bright-idea",
    voice: "en-US-AndrewNeural",
    bg: null,
    brand: "MINDFUEL LAB",
    handle: "@themindfuel.lab",
    noTts: false,
    out: null,
    overrideFile: null,
    timer: null,
  };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--id") opts.id = args[++i];
    else if (a === "--theme") opts.theme = args[++i];
    else if (a === "--voice") opts.voice = args[++i];
    else if (a === "--bg") opts.bg = args[++i];
    else if (a === "--brand") opts.brand = args[++i];
    else if (a === "--handle") opts.handle = args[++i];
    else if (a === "--no-tts") opts.noTts = true;
    else if (a === "--out") opts.out = args[++i];
    else if (a === "--override-file") opts.overrideFile = args[++i];
    else if (a === "--timer") {
      const val = args[++i];
      opts.timer = val === "auto" ? null : Number(val);
    }
  }
  return opts;
}

function main() {
  const opts = parseArgs();
  const compId = COMP_MAP[opts.theme];
  if (!compId) {
    throw new Error(
      `Unknown theme "${opts.theme}". Choose one of: ${Object.keys(COMP_MAP).join(", ")}`
    );
  }

  const riddles = JSON.parse(fs.readFileSync(path.resolve("data/riddles.json"), "utf8"));
  const baseItem = riddles.find((r) => r.id === opts.id);
  if (!baseItem) {
    throw new Error(`Could not find item with id "${opts.id}" in data/riddles.json`);
  }

  let overrides = {};
  if (opts.overrideFile && fs.existsSync(path.resolve(opts.overrideFile))) {
    overrides = JSON.parse(fs.readFileSync(path.resolve(opts.overrideFile), "utf8"));
  }

  // Merge non-destructively so original data/riddles.json is never mutated
  const mergedRiddleText =
    overrides.riddle !== undefined ? String(overrides.riddle) : baseItem.riddle;
  const resolvedTimer =
    opts.timer && Number.isFinite(opts.timer)
      ? opts.timer
      : computeAutoTimerSeconds(mergedRiddleText);

  const item = {
    ...baseItem,
    ...(overrides.hook !== undefined ? { hook: String(overrides.hook) } : {}),
    ...(overrides.riddle !== undefined ? { riddle: mergedRiddleText } : {}),
    ...(overrides.hint !== undefined ? { hint: String(overrides.hint) } : {}),
    ...(overrides.answer !== undefined ? { answer: String(overrides.answer) } : {}),
    timerSeconds: resolvedTimer,
  };

  const venvPython = path.resolve(".venv", "Scripts", "python.exe");
  const pythonCmd = fs.existsSync(venvPython) ? venvPython : "python";

  // Ensure SFX exist
  if (!fs.existsSync(path.resolve("public/sfx/tick.wav"))) {
    execFileSync(pythonCmd, ["scripts/generate-sfx.py"], { stdio: "inherit" });
  }

  const publicAudioRel = path.join("audio", item.id);
  const publicAudioDir = path.resolve("public", publicAudioRel);
  fs.mkdirSync(publicAudioDir, { recursive: true });

  let riddleDur = 4.2;
  let answerDur = 2.0;
  let audioAssets = {
    tickAudio: "sfx/tick.wav",
    revealAudio: "sfx/reveal.wav",
  };

  if (!opts.noTts) {
    console.log(`Generating voiceover for ${item.id} (${opts.voice})...`);
    const ttsOut = execFileSync(
      pythonCmd,
      [
        "scripts/generate-tts.py",
        "--riddle",
        item.riddle,
        "--hint",
        item.hint || "",
        "--answer",
        item.answer,
        "--voice",
        opts.voice,
        "--out-dir",
        publicAudioDir,
      ],
      { encoding: "utf8" }
    );
    const meta = JSON.parse(ttsOut.trim());
    riddleDur = meta.riddleDuration;
    answerDur = meta.answerDuration;
    audioAssets = {
      ...audioAssets,
      riddleAudio: `audio/${item.id}/riddle.mp3`,
      answerAudio: `audio/${item.id}/answer.mp3`,
      ...(meta.hintAudio ? { hintAudio: `audio/${item.id}/hint.mp3` } : {}),
    };
  }

  // Optional custom background image for weekend cinematic hybrid reels
  let bgSrc = undefined;
  const candidateBg = opts.bg || item.backgroundImage;
  if (candidateBg && fs.existsSync(path.resolve(candidateBg))) {
    const ext = path.extname(candidateBg);
    const destRel = path.join("backgrounds", `${item.id}${ext}`);
    const destAbs = path.resolve("public", destRel);
    fs.mkdirSync(path.dirname(destAbs), { recursive: true });
    fs.copyFileSync(path.resolve(candidateBg), destAbs);
    bgSrc = destRel.replace(/\\/g, "/");
  }

  const timerSec = item.timerSeconds || 8;
  const riddleStartFrame = Math.round(FPS * 0.6);
  const timerStartFrame = riddleStartFrame + Math.round((riddleDur + 0.35) * FPS);
  const hintStartFrame = timerStartFrame + Math.round(timerSec * 0.42 * FPS);
  const revealStartFrame = timerStartFrame + Math.round(timerSec * FPS);
  const totalFrames =
    revealStartFrame + Math.round(Math.max(3.6, answerDur + 1.8) * FPS);

  const timings = {
    hookEndFrame: Math.round(FPS * 1.9),
    riddleStartFrame,
    timerStartFrame,
    hintStartFrame,
    revealStartFrame,
    totalFrames,
  };

  const outDir = path.resolve("output");
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = opts.out
    ? path.resolve(opts.out)
    : path.join(outDir, `${item.id}-${opts.theme}.mp4`);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });

  // Write props JSON cleanly to avoid shell escaping issues on Windows
  const propsFile = path.resolve(
    outDir,
    `.props-${item.id}-${Date.now()}.json`
  );
  fs.writeFileSync(
    propsFile,
    JSON.stringify(
      {
        item,
        themeId: opts.theme,
        brandName: opts.brand,
        brandHandle: opts.handle,
        ...(bgSrc ? { backgroundImageSrc: bgSrc } : {}),
        audio: audioAssets,
        timings,
      },
      null,
      2
    ),
    "utf8"
  );

  console.log(`Rendering ${outFile} (${(totalFrames / FPS).toFixed(1)}s)...`);
  const remotionCli = path.resolve("node_modules/@remotion/cli/remotion-cli.js");
  const res = spawnSync(
    process.execPath,
    [
      remotionCli,
      "render",
      "src/index.ts",
      compId,
      outFile,
      `--props=${propsFile}`,
      "--timeout=120000",
    ],
    { stdio: "inherit" }
  );

  fs.rmSync(propsFile, { force: true });

  if (res.status !== 0) {
    process.exit(res.status || 1);
  }
  console.log(`Done! Saved: ${outFile}`);
}

main();
