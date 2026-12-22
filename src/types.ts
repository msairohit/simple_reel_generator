export type ContentType = "riddle" | "mental-math" | "spot-the-diff";

export type RiddleCategory =
  | "mystery"
  | "logic"
  | "nature"
  | "everyday"
  | "wordplay"
  | "mind";

export type ThemeId =
  | "neon-cyber"
  | "cinematic-hybrid"
  | "bright-idea"
  | "puzzle-blue"
  | "dream-dice"
  | "mono-mystery"
  | "orange-confusion";

export interface BrainGymItem {
  id: string;
  sourceIndex?: number;
  type: ContentType;
  category: RiddleCategory;
  difficulty: "Easy" | "Medium" | "Hard";
  hook: string;
  riddle: string;
  hint: string;
  answer: string;
  timerSeconds: number;
  status?: "pending" | "rendered" | "posted";
  mode?: "normal" | "cinematic";
  backgroundImage?: string | null;
  safeBgPrompt?: string;
}

export interface ReelTimings {
  hookEndFrame: number;
  riddleStartFrame: number;
  timerStartFrame: number;
  hintStartFrame: number;
  revealStartFrame: number;
  totalFrames: number;
}

export interface ReelAudioAssets {
  riddleAudio?: string;
  hintAudio?: string;
  answerAudio?: string;
  tickAudio?: string;
  revealAudio?: string;
}

export type ReelProps = {
  item: BrainGymItem;
  themeId: ThemeId;
  brandName?: string;
  brandHandle?: string;
  backgroundImageSrc?: string;
  audio?: ReelAudioAssets;
  timings?: ReelTimings;
};
