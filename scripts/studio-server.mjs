import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const PORT = Number(process.env.PORT || 3333);
const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data");
const OUTPUT_DIR = path.join(ROOT, "output");
const PUBLIC_BG_DIR = path.join(ROOT, "public", "backgrounds");
const VOICE_PREVIEW_DIR = path.join(ROOT, "public", "voice-previews");
const UI_FILE = path.join(ROOT, "ui", "index.html");
const RIDDLES_FILE = path.join(DATA_DIR, "riddles.json");
const GENERATIONS_FILE = path.join(DATA_DIR, "generations.json");

const THEMES = [
  {
    id: "bright-idea",
    name: "Bright Idea",
    description: "Torn yellow paper & hand-drawn lightbulb",
    bg: "/backgrounds/torn-yellow-paper-with-hand-drawn-light-bulb-white-background.jpg",
    accent: "#facc15",
  },
  {
    id: "puzzle-blue",
    name: "Puzzle Blue",
    description: "Vibrant blue flat-lay with white puzzle pieces",
    bg: "/backgrounds/white-puzzles-blue-background-flat-lay.jpg",
    accent: "#38bdf8",
  },
  {
    id: "dream-dice",
    name: "Dream Dice",
    description: "Sunny 3D dice canyon for logic & probability",
    bg: "/backgrounds/view-3d-dice-with-abstract-scenery.jpg",
    accent: "#fb923c",
  },
  {
    id: "mono-mystery",
    name: "Mono Mystery",
    description: "Minimal black & white ? portrait + amber accent",
    bg: "/backgrounds/anemone123-question-2736480.jpg",
    accent: "#f59e0b",
  },
  {
    id: "orange-confusion",
    name: "Orange Confusion",
    description: "3D white thinker & glossy orange ? marks",
    bg: "/backgrounds/peggy_marco-ask-1014060.jpg",
    accent: "#f97316",
  },
  {
    id: "neon-cyber",
    name: "Neon Quiz",
    description: "Animated deep navy, cyan & violet gradient",
    bg: null,
    accent: "#22d3ee",
  },
  {
    id: "cinematic-hybrid",
    name: "Cinematic Hybrid",
    description: "Weekend special full-bleed spoiler-free scene",
    bg: "/backgrounds/mystery-sample.jpg",
    accent: "#fbbf24",
  },
];

const VOICES = [
  { id: "en-US-AndrewNeural", label: "Andrew (US Male — Warm, clear)" },
  { id: "en-US-AvaNeural", label: "Ava (US Female — Crisp, engaging)" },
  { id: "en-US-BrianNeural", label: "Brian (US Male — Casual, modern)" },
  { id: "en-US-EmmaNeural", label: "Emma (US Female — Friendly, bright)" },
  { id: "en-US-ChristopherNeural", label: "Christopher (US Male — Deep narrator)" },
  { id: "en-US-AriaNeural", label: "Aria (US Female — Expressive, lively)" },
  { id: "en-GB-RyanNeural", label: "Ryan (UK Male — Classic, smooth)" },
  { id: "en-GB-SoniaNeural", label: "Sonia (UK Female — Polished)" },
  { id: "en-IN-PrabhatNeural", label: "Prabhat (India Male — Natural)" },
  { id: "en-IN-NeerjaNeural", label: "Neerja (India Female — Natural)" },
  { id: "en-AU-WilliamNeural", label: "William (AU Male — Friendly, energetic)" },
  { id: "en-CA-LiamNeural", label: "Liam (CA Male — Smooth, upbeat)" },
];

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".wav": "audio/wav",
  ".mp3": "audio/mpeg",
};

let activeJob = null;

function readJson(filePath, fallback) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(filePath, value) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2), "utf8");
}

function loadGenerations() {
  const list = readJson(GENERATIONS_FILE, []);
  const riddles = readJson(RIDDLES_FILE, []);

  // Auto-import any pre-existing sample video (like riddle-001-bright-idea.mp4) once
  const existingFiles = new Set(list.map((g) => g.filename));
  const legacyFile = "riddle-001-bright-idea.mp4";
  const legacyPath = path.join(OUTPUT_DIR, legacyFile);
  if (!existingFiles.has(legacyFile) && fs.existsSync(legacyPath)) {
    const r = riddles.find((x) => x.id === "riddle-001");
    if (r) {
      list.unshift({
        id: `gen-legacy-001`,
        riddleId: r.id,
        version: 1,
        parentId: null,
        filename: legacyFile,
        videoUrl: `/videos/${legacyFile}`,
        themeId: "bright-idea",
        voice: "en-US-AndrewNeural",
        brandName: "DAILY BRAIN GYM",
        brandHandle: "@dailybraingym",
        timerSeconds: r.timerSeconds || 8,
        noTts: false,
        hook: r.hook,
        riddle: r.riddle,
        hint: r.hint,
        answer: r.answer,
        createdAt: fs.statSync(legacyPath).mtime.toISOString(),
        comments: [],
        status: "done",
      });
      writeJson(GENERATIONS_FILE, list);
    }
  }
  return list;
}

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function readBody(req, maxBytes = 2 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > maxBytes) {
        reject(new Error("Request body too large"));
      }
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

function serveFileWithRange(req, res, filePath) {
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME[ext] || "application/octet-stream";
  const stat = fs.statSync(filePath);
  const range = req.headers.range;

  if (range && ext === ".mp4") {
    const [startStr, endStr] = range.replace(/bytes=/, "").split("-");
    const start = parseInt(startStr, 10) || 0;
    const end = endStr ? parseInt(endStr, 10) : stat.size - 1;
    const chunkSize = end - start + 1;
    res.writeHead(206, {
      "Content-Range": `bytes ${start}-${end}/${stat.size}`,
      "Accept-Ranges": "bytes",
      "Content-Length": chunkSize,
      "Content-Type": contentType,
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, {
    "Content-Length": stat.size,
    "Content-Type": contentType,
    "Accept-Ranges": "bytes",
  });
  fs.createReadStream(filePath).pipe(res);
}

function getSafeBackgroundList() {
  if (!fs.existsSync(PUBLIC_BG_DIR)) return [];
  return fs
    .readdirSync(PUBLIC_BG_DIR)
    .filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f))
    .map((f) => ({ filename: f, url: `/backgrounds/${encodeURIComponent(f)}` }));
}

function nextVersionFilename(riddleId, themeId, existingGens) {
  const riddleGens = existingGens.filter((g) => g.riddleId === riddleId);
  const maxVersion = riddleGens.reduce((m, g) => Math.max(m, g.version || 0), 0);
  const version = maxVersion + 1;
  const ts = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  let filename = `${riddleId}_v${version}_${themeId}_${ts}.mp4`;
  while (fs.existsSync(path.join(OUTPUT_DIR, filename))) {
    filename = `${riddleId}_v${version}_${themeId}_${Date.now()}.mp4`;
  }
  return { version, filename };
}

function computeAutoTimerSeconds(riddleText) {
  const len = String(riddleText || "").trim().length;
  if (len < 70) return 6;
  if (len < 130) return 8;
  if (len < 190) return 10;
  return 12;
}

function getPythonCmd() {
  const venvPy = path.join(ROOT, ".venv", "Scripts", "python.exe");
  return fs.existsSync(venvPy) ? venvPy : "python";
}

function ensureVoicePreview(voiceId) {
  return new Promise((resolve, reject) => {
    fs.mkdirSync(VOICE_PREVIEW_DIR, { recursive: true });
    const safeName = voiceId.replace(/[^a-zA-Z0-9_-]/g, "");
    const outPath = path.join(VOICE_PREVIEW_DIR, `${safeName}.mp3`);
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 500) {
      return resolve(outPath);
    }
    const sampleText =
      "Can you solve today's brain teaser before time runs out? Pause if you need to!";
    const pyCode = [
      "-c",
      `import asyncio, edge_tts; asyncio.run(edge_tts.Communicate(${JSON.stringify(sampleText)}, ${JSON.stringify(voiceId)}, rate="+4%").save(${JSON.stringify(outPath)}))`,
    ];
    const child = spawn(getPythonCmd(), pyCode, { cwd: ROOT });
    let errText = "";
    child.stderr.on("data", (d) => (errText += d.toString()));
    child.on("close", (code) => {
      if (code === 0 && fs.existsSync(outPath)) resolve(outPath);
      else reject(new Error(errText || `edge-tts failed (code ${code})`));
    });
  });
}

function pushJobLog(text) {
  if (!activeJob) return;
  const lines = String(text).split(/\r?\n/).filter(Boolean);
  for (const line of lines) {
    activeJob.logs.push(line);
  }
  if (activeJob.logs.length > 80) {
    activeJob.logs = activeJob.logs.slice(-80);
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || "/", `http://${req.headers.host}`);
    const pathname = reqUrl.pathname;

    if (req.method === "GET" && pathname === "/") {
      return serveFileWithRange(req, res, UI_FILE);
    }

    if (req.method === "GET" && pathname.startsWith("/backgrounds/")) {
      const name = decodeURIComponent(pathname.replace("/backgrounds/", ""));
      const target = path.resolve(PUBLIC_BG_DIR, name);
      if (!target.startsWith(PUBLIC_BG_DIR)) {
        res.writeHead(403);
        return res.end("Forbidden");
      }
      return serveFileWithRange(req, res, target);
    }

    if (req.method === "GET" && pathname.startsWith("/videos/")) {
      const name = decodeURIComponent(pathname.replace("/videos/", ""));
      const target = path.resolve(OUTPUT_DIR, name);
      if (!target.startsWith(OUTPUT_DIR)) {
        res.writeHead(403);
        return res.end("Forbidden");
      }
      return serveFileWithRange(req, res, target);
    }

    if (req.method === "GET" && pathname === "/api/state") {
      const riddles = readJson(RIDDLES_FILE, []);
      const generations = loadGenerations();
      const usedSet = new Set(generations.map((g) => g.riddleId));
      const enrichedRiddles = riddles.map((r) => ({
        ...r,
        versionCount: generations.filter((g) => g.riddleId === r.id).length,
        used: usedSet.has(r.id),
      }));
      return sendJson(res, 200, {
        riddles: enrichedRiddles,
        themes: THEMES,
        backgrounds: getSafeBackgroundList(),
        voices: VOICES,
        generations,
        activeJob,
      });
    }

    if (req.method === "GET" && pathname === "/api/voice-preview") {
      const voiceId = reqUrl.searchParams.get("voice") || "";
      const allowed = VOICES.find((v) => v.id === voiceId);
      if (!allowed) {
        return sendJson(res, 400, { error: "Invalid voice id" });
      }
      const mp3Path = await ensureVoicePreview(voiceId);
      return serveFileWithRange(req, res, mp3Path);
    }

    if (req.method === "GET" && pathname === "/api/job") {
      return sendJson(res, 200, { activeJob });
    }

    if (req.method === "POST" && pathname === "/api/comment") {
      const body = await readBody(req);
      const { generationId, text } = body;
      if (!generationId || !String(text || "").trim()) {
        return sendJson(res, 400, { error: "generationId and comment text are required" });
      }
      const generations = loadGenerations();
      const gen = generations.find((g) => g.id === generationId);
      if (!gen) {
        return sendJson(res, 404, { error: "Generation version not found" });
      }
      gen.comments = gen.comments || [];
      gen.comments.push({
        id: `cmt-${Date.now()}`,
        text: String(text).trim(),
        createdAt: new Date().toISOString(),
      });
      writeJson(GENERATIONS_FILE, generations);
      return sendJson(res, 200, { generation: gen, generations });
    }

    if (req.method === "POST" && pathname === "/api/upload-background") {
      const body = await readBody(req, 18 * 1024 * 1024);
      const { filename, dataUrl } = body;
      if (!filename || !dataUrl) {
        return sendJson(res, 400, { error: "filename and dataUrl are required" });
      }
      const match = String(dataUrl).match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i);
      if (!match) {
        return sendJson(res, 400, { error: "Only PNG, JPG, or WEBP images are supported" });
      }
      const extRaw = match[1].toLowerCase();
      const ext = extRaw === "jpeg" ? "jpg" : extRaw;
      const base = path
        .basename(String(filename), path.extname(String(filename)))
        .replace(/[^a-zA-Z0-9_-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60) || "custom-bg";
      fs.mkdirSync(PUBLIC_BG_DIR, { recursive: true });
      let savedName = `${base}.${ext}`;
      if (fs.existsSync(path.join(PUBLIC_BG_DIR, savedName))) {
        savedName = `${base}-${Date.now()}.${ext}`;
      }
      const outPath = path.join(PUBLIC_BG_DIR, savedName);
      fs.writeFileSync(outPath, Buffer.from(match[2], "base64"));
      return sendJson(res, 200, {
        filename: savedName,
        url: `/backgrounds/${encodeURIComponent(savedName)}`,
        backgrounds: getSafeBackgroundList(),
      });
    }

    if (req.method === "POST" && pathname === "/api/generate") {
      if (activeJob && activeJob.status === "running") {
        return sendJson(res, 409, { error: "A render is already running. Please wait for it to finish." });
      }
      const body = await readBody(req);
      const riddles = readJson(RIDDLES_FILE, []);
      const baseItem = riddles.find((r) => r.id === body.riddleId);
      if (!baseItem) {
        return sendJson(res, 404, { error: "Riddle not found" });
      }
      const themeId = body.themeId || "bright-idea";
      const validTheme = THEMES.find((t) => t.id === themeId);
      if (!validTheme) {
        return sendJson(res, 400, { error: `Unknown themeId: ${themeId}` });
      }

      const generations = loadGenerations();
      const { version, filename } = nextVersionFilename(baseItem.id, themeId, generations);
      const outPath = path.join(OUTPUT_DIR, filename);
      const genId = `gen-${Date.now()}`;
      const voice = body.voice || "en-US-AndrewNeural";
      const brandName = String(body.brandName || "MINDFUEL LAB").trim();
      const brandHandle = String(body.brandHandle || "@themindfuel.lab").trim();
      const hook = String(body.hook ?? baseItem.hook).trim();
      const riddle = String(body.riddle ?? baseItem.riddle).trim();
      const hint = String(body.hint ?? baseItem.hint).trim();
      const answer = String(body.answer ?? baseItem.answer).trim();

      const parsedTimer = Number(body.timerSeconds);
      const timerSeconds =
        Number.isFinite(parsedTimer) && parsedTimer > 0
          ? Math.max(4, Math.min(20, Math.round(parsedTimer)))
          : 12;
      const timerMode = "manual";
      const noTts = Boolean(body.noTts);
      const parentId = body.parentId || null;
      const revisionNote = String(body.revisionNote || "").trim();
      const customBgFilename = body.customBackground ? path.basename(String(body.customBackground)) : "";
      const customBgPath =
        customBgFilename && fs.existsSync(path.join(PUBLIC_BG_DIR, customBgFilename))
          ? path.join(PUBLIC_BG_DIR, customBgFilename)
          : null;

      // Write non-destructive per-version override JSON
      fs.mkdirSync(OUTPUT_DIR, { recursive: true });
      const overrideFile = path.join(OUTPUT_DIR, `.override-${genId}.json`);
      writeJson(overrideFile, { hook, riddle, hint, answer });

      const newGen = {
        id: genId,
        riddleId: baseItem.id,
        version,
        parentId,
        revisionNote,
        filename,
        videoUrl: `/videos/${encodeURIComponent(filename)}`,
        themeId,
        voice,
        brandName,
        brandHandle,
        customBackground: customBgPath ? customBgFilename : null,
        timerMode,
        timerSeconds,
        noTts,
        hook,
        riddle,
        hint,
        answer,
        createdAt: new Date().toISOString(),
        comments: revisionNote
          ? [{ id: `cmt-${Date.now()}`, text: `Revision note: ${revisionNote}`, createdAt: new Date().toISOString() }]
          : [],
        status: "rendering",
      };

      generations.unshift(newGen);
      writeJson(GENERATIONS_FILE, generations);

      const args = [
        path.join("scripts", "render-reel.mjs"),
        "--id",
        baseItem.id,
        "--theme",
        themeId,
        "--voice",
        voice,
        "--brand",
        brandName,
        "--handle",
        brandHandle,
        "--timer",
        String(timerSeconds),
        "--out",
        outPath,
        "--override-file",
        overrideFile,
      ];
      if (customBgPath) args.push("--bg", customBgPath);
      if (noTts) args.push("--no-tts");

      activeJob = {
        id: genId,
        riddleId: baseItem.id,
        version,
        filename,
        status: "running",
        startedAt: new Date().toISOString(),
        logs: [`Starting render v${version} for ${baseItem.id} (${themeId})...`],
        error: null,
      };

      const child = spawn(process.execPath, args, { cwd: ROOT });
      child.stdout.on("data", (d) => pushJobLog(d.toString()));
      child.stderr.on("data", (d) => pushJobLog(d.toString()));
      child.on("close", (code) => {
        fs.rmSync(overrideFile, { force: true });
        const latest = readJson(GENERATIONS_FILE, []);
        const rec = latest.find((g) => g.id === genId);
        if (code === 0) {
          if (rec) rec.status = "done";
          activeJob.status = "done";
          pushJobLog(`Finished! Saved output/${filename}`);
        } else {
          if (rec) rec.status = "failed";
          activeJob.status = "failed";
          activeJob.error = `Render exited with code ${code}`;
        }
        writeJson(GENERATIONS_FILE, latest);
      });

      return sendJson(res, 202, { job: activeJob, generation: newGen });
    }

    res.writeHead(404);
    res.end("Not found");
  } catch (err) {
    sendJson(res, 500, { error: err.message || "Internal server error" });
  }
});

server.listen(PORT, () => {
  console.log(`\nMindFuel Lab Reel Studio UI running at: http://localhost:${PORT}\n`);
});
