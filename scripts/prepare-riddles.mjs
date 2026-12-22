import fs from "node:fs";
import path from "node:path";

const SOURCE_FILE =
  "D:\\my_projects\\react_native_projects\\riddles-app\\assets\\data\\riddles.js";
const DATA_DIR = path.resolve("data");

function normalizeText(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function normalizeAnswer(str) {
  return normalizeText(str)
    .replace(/^(a|an|the)\s+/, "")
    .trim();
}

function classifyRiddle(riddleText, answerText) {
  const t = riddleText.toLowerCase();

  // Classify purely by the mood/style of the riddle itself (never the answer!)
  if (
    /\b(letter|alphabet|word|spell|begins with|ends with|syllable|vowel|plural|sentence|rhyme)\b/.test(
      t
    )
  ) {
    return "wordplay";
  }
  if (
    /\b(number|count|twice|once|hundred|thousand|year|years|age|older|younger|more|less|add|subtract|half|double|clock|time|hour|minute|month|day)\b/.test(
      t
    )
  ) {
    return "logic";
  }
  if (
    /\b(night|dark|shadow|dead|alive|ghost|silent|secret|invisible|never seen|can't be seen|disappear|vanish|fear|mystery)\b/.test(
      t
    )
  ) {
    return "mystery";
  }
  if (
    /\b(sky|moon|sun|star|cloud|wind|rain|ocean|sea|river|mountain|forest|tree|leaf|earth|world|nature|storm|fire|water)\b/.test(
      t
    )
  ) {
    return "nature";
  }
  if (
    /\b(city|cities|house|room|door|window|key|table|chair|bed|pocket|book|page|road|bridge|bottle|cup|money|gold)\b/.test(
      t
    )
  ) {
    return "everyday";
  }

  // Fallback rotation based on riddle length for visual variety
  const fallbacks = ["mystery", "mind", "logic", "nature"];
  const answerLen = String(answerText || "").length;
  return fallbacks[(riddleText.length + answerLen) % fallbacks.length];
}

function estimateDifficulty(riddleText) {
  const len = riddleText.length;
  if (len < 65) return "Easy";
  if (len < 120) return "Medium";
  return "Hard";
}

function pickHook(category, index) {
  const hooksByCategory = {
    wordplay: [
      "90% miss the trick here.",
      "Read every single word carefully.",
      "Look closer than you think.",
    ],
    logic: [
      "Can you solve this in 10 seconds?",
      "Stop and think for a second.",
      "Most people overthink this one.",
    ],
    mystery: [
      "Only sharp minds get this.",
      "Pause the timer if you need to.",
      "A classic brain teaser. Ready?",
    ],
    nature: [
      "Can you crack today's riddle?",
      "Bet you can't get this in 10s.",
      "Test your focus on this one.",
    ],
    everyday: [
      "You've seen this before. Guess it.",
      "Simple clue. Tricky answer.",
      "Think fast — no cheating!",
    ],
    mind: [
      "Daily Brain Gym challenge.",
      "Comment your guess before the reveal!",
      "Don't scroll until you solve it.",
    ],
  };
  const pool = hooksByCategory[category] || hooksByCategory.mind;
  return pool[index % pool.length];
}

// Spoiler-free cinematic background prompt hints (used ONLY for weekend AI-illustrated reels).
// Deliberately abstract and mood-based so the background NEVER reveals the answer.
const SAFE_BG_PROMPTS = {
  wordplay:
    "Abstract editorial background of floating blurred golden paper pages and soft ink particles in moody midnight indigo light, minimalist depth of field, no readable text, no letters, vertical 9:16",
  logic:
    "Sleek geometric glass prisms and glowing cyan light lines refracting across a dark matte obsidian surface, calm futuristic minimal art, vertical 9:16, no text, no numbers",
  mystery:
    "Atmospheric misty twilight hallway with warm amber lantern glow fading into deep charcoal teal shadows, subtle dust motes, cinematic moody illustration, vertical 9:16, no text, no people",
  nature:
    "Moody atmospheric abstract twilight horizon over soft layered clouds and gentle floating light dust, deep emerald and midnight blue palette, painterly minimal style, vertical 9:16, no text",
  everyday:
    "Warm cozy dark-academia desk bokeh background with soft glowing brass lamp light and blurred wooden shadows, shallow depth of field, calm moody aesthetic, vertical 9:16, no text, no recognizable specific objects",
  mind:
    "Minimalist dark violet and deep blue nebula of soft glowing light filaments and gentle floating bokeh spheres, serene brain-teaser aesthetic, vertical 9:16, no text",
};

function main() {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  const raw = fs.readFileSync(SOURCE_FILE, "utf8");
  const match = raw.match(/export\s+default\s*(\[[\s\S]*\]);?/);
  if (!match) {
    throw new Error("Could not parse export default array from riddles.js");
  }

  const parsed = new Function(`return ${match[1]}`)();
  const seenText = new Set();
  const uniqueText = [];

  for (const item of parsed) {
    const riddle = String(item.Riddle || "").trim();
    const answer = String(item.Answer || "").trim();
    const hint = String(item.Hint || "").trim();
    if (!riddle || !answer) continue;

    const norm = normalizeText(riddle);
    if (seenText.has(norm)) continue;
    seenText.add(norm);

    uniqueText.push({
      sourceIndex: item.Index,
      riddle,
      answer,
      hint,
    });
  }

  // Pick the richest/cleanest single riddle per unique normalized answer
  const bestByAnswer = new Map();
  for (const item of uniqueText) {
    const ansKey = normalizeAnswer(item.answer);
    const existing = bestByAnswer.get(ansKey);
    // Prefer riddles with a hint and moderate length (great for 15-25s Reels)
    const score = (r) =>
      (r.hint ? 10 : 0) + (r.riddle.length >= 45 && r.riddle.length <= 150 ? 5 : 0) + (r.riddle.includes("What am I") ? 2 : 0);

    if (!existing || score(item) > score(existing)) {
      bestByAnswer.set(ansKey, item);
    }
  }

  const curated = Array.from(bestByAnswer.values()).map((item, idx) => {
    const category = classifyRiddle(item.riddle, item.answer);
    return {
      id: `riddle-${String(idx + 1).padStart(3, "0")}`,
      sourceIndex: item.sourceIndex,
      type: "riddle",
      category,
      difficulty: estimateDifficulty(item.riddle),
      hook: pickHook(category, idx),
      riddle: item.riddle,
      hint: item.hint,
      answer: item.answer,
      timerSeconds: 12,
      status: "pending",
      mode: "normal",
      backgroundImage: null,
      safeBgPrompt: SAFE_BG_PROMPTS[category],
    };
  });

  fs.writeFileSync(
    path.join(DATA_DIR, "riddles.json"),
    JSON.stringify(curated, null, 2),
    "utf8"
  );
  fs.writeFileSync(
    path.join(DATA_DIR, "riddles_all_unique.json"),
    JSON.stringify(uniqueText, null, 2),
    "utf8"
  );

  const byCat = curated.reduce((acc, r) => {
    acc[r.category] = (acc[r.category] || 0) + 1;
    return acc;
  }, {});

  console.log(
    JSON.stringify(
      {
        totalSource: parsed.length,
        uniqueTexts: uniqueText.length,
        curatedUniqueAnswers: curated.length,
        categories: byCat,
      },
      null,
      2
    )
  );
}

main();
