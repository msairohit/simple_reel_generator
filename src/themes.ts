import type { RiddleCategory, ThemeId } from "./types";

export interface ThemePreset {
  id: ThemeId;
  name: string;
  description: string;
  isLight: boolean;
  defaultBgImage?: string;
  bgObjectPosition?: string;
  bgBase: string;
  bgGradientA: string;
  bgGradientB: string;
  cardBg: string;
  cardBorder: string;
  cardShadow: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentAlt: string;
  accentText: string;
  badgeBg: string;
  badgeText: string;
  timerTrack: string;
  timerUrgent: string;
  revealBg: string;
  revealBorder: string;
  revealText: string;
  scrimOverlay: string;
  fontHeading: string;
  fontBody: string;
}

export const THEMES: Record<ThemeId, ThemePreset> = {
  "bright-idea": {
    id: "bright-idea",
    name: "Bright Idea",
    description: "Torn yellow paper & hand-drawn lightbulb. Playful, crisp & super scroll-stopping.",
    isLight: true,
    defaultBgImage:
      "backgrounds/torn-yellow-paper-with-hand-drawn-light-bulb-white-background.jpg",
    bgObjectPosition: "center bottom",
    bgBase: "#F8EE7A",
    bgGradientA: "#FDE047",
    bgGradientB: "#FFFFFF",
    cardBg: "rgba(255, 255, 255, 0.90)",
    cardBorder: "rgba(20, 20, 20, 0.16)",
    cardShadow: "0 24px 60px rgba(20, 20, 20, 0.14)",
    textPrimary: "#141414",
    textSecondary: "#27272A",
    textMuted: "#52525B",
    accent: "#141414",
    accentAlt: "#F59E0B",
    accentText: "#FEF08A",
    badgeBg: "rgba(20, 20, 20, 0.08)",
    badgeText: "#141414",
    timerTrack: "rgba(20, 20, 20, 0.12)",
    timerUrgent: "#DC2626",
    revealBg: "linear-gradient(135deg, rgba(254, 240, 138, 0.94), rgba(253, 224, 71, 0.88))",
    revealBorder: "#141414",
    revealText: "#141414",
    scrimOverlay:
      "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 60%, rgba(255,255,255,0.12) 100%)",
    fontHeading: "'Space Grotesk', system-ui, sans-serif",
    fontBody: "'Inter', system-ui, sans-serif",
  },
  "puzzle-blue": {
    id: "puzzle-blue",
    name: "Puzzle Blue",
    description: "Vibrant flat-lay blue with white puzzle pieces. Clean brain-teaser vibe.",
    isLight: true,
    defaultBgImage: "backgrounds/white-puzzles-blue-background-flat-lay.jpg",
    bgObjectPosition: "center center",
    bgBase: "#2CA5D8",
    bgGradientA: "#38BDF8",
    bgGradientB: "#0284C7",
    cardBg: "rgba(255, 255, 255, 0.92)",
    cardBorder: "rgba(11, 37, 69, 0.14)",
    cardShadow: "0 26px 65px rgba(7, 41, 77, 0.24)",
    textPrimary: "#0B2545",
    textSecondary: "#1E3A5F",
    textMuted: "#475569",
    accent: "#0284C7",
    accentAlt: "#F59E0B",
    accentText: "#FFFFFF",
    badgeBg: "rgba(255, 255, 255, 0.88)",
    badgeText: "#0B2545",
    timerTrack: "rgba(11, 37, 69, 0.12)",
    timerUrgent: "#E11D48",
    revealBg: "linear-gradient(135deg, rgba(11, 37, 69, 0.94), rgba(3, 105, 161, 0.94))",
    revealBorder: "#FDE047",
    revealText: "#FEF08A",
    scrimOverlay:
      "linear-gradient(180deg, rgba(11,37,69,0.16) 0%, rgba(11,37,69,0.06) 55%, rgba(11,37,69,0.22) 100%)",
    fontHeading: "'Space Grotesk', system-ui, sans-serif",
    fontBody: "'Inter', system-ui, sans-serif",
  },
  "dream-dice": {
    id: "dream-dice",
    name: "Dream Dice",
    description: "Sunny 3D dice floating down a sky-blue canyon. Great for logic & probability.",
    isLight: true,
    defaultBgImage: "backgrounds/view-3d-dice-with-abstract-scenery.jpg",
    bgObjectPosition: "center center",
    bgBase: "#93C5FD",
    bgGradientA: "#FDE047",
    bgGradientB: "#BAE6FD",
    cardBg: "rgba(255, 255, 255, 0.84)",
    cardBorder: "rgba(15, 23, 42, 0.12)",
    cardShadow: "0 24px 70px rgba(15, 23, 42, 0.18)",
    textPrimary: "#0F172A",
    textSecondary: "#1E293B",
    textMuted: "#475569",
    accent: "#EA580C",
    accentAlt: "#0284C7",
    accentText: "#FFFFFF",
    badgeBg: "rgba(255, 255, 255, 0.84)",
    badgeText: "#0F172A",
    timerTrack: "rgba(15, 23, 42, 0.12)",
    timerUrgent: "#DC2626",
    revealBg: "linear-gradient(135deg, rgba(254, 243, 199, 0.94), rgba(255, 255, 255, 0.92))",
    revealBorder: "#EA580C",
    revealText: "#9A3412",
    scrimOverlay:
      "linear-gradient(180deg, rgba(15,23,42,0.12) 0%, rgba(15,23,42,0.06) 50%, rgba(15,23,42,0.22) 100%)",
    fontHeading: "'Space Grotesk', system-ui, sans-serif",
    fontBody: "'Inter', system-ui, sans-serif",
  },
  "mono-mystery": {
    id: "mono-mystery",
    name: "Mono Mystery",
    description: "Minimal black & white question card aesthetic with bold amber highlights.",
    isLight: false,
    defaultBgImage: "backgrounds/anemone123-question-2736480.jpg",
    bgObjectPosition: "72% center",
    bgBase: "#141416",
    bgGradientA: "#27272A",
    bgGradientB: "#09090B",
    cardBg: "rgba(14, 14, 17, 0.80)",
    cardBorder: "rgba(255, 255, 255, 0.24)",
    cardShadow: "0 28px 80px rgba(0, 0, 0, 0.55)",
    textPrimary: "#FAFAFA",
    textSecondary: "#E4E4E7",
    textMuted: "#A1A1AA",
    accent: "#F59E0B",
    accentAlt: "#FFFFFF",
    accentText: "#09090B",
    badgeBg: "rgba(14, 14, 17, 0.72)",
    badgeText: "#FCD34D",
    timerTrack: "rgba(255, 255, 255, 0.16)",
    timerUrgent: "#EF4444",
    revealBg: "linear-gradient(135deg, rgba(245, 158, 11, 0.28), rgba(24, 24, 27, 0.88))",
    revealBorder: "#F59E0B",
    revealText: "#FEF3C7",
    scrimOverlay:
      "linear-gradient(180deg, rgba(9,9,11,0.42) 0%, rgba(9,9,11,0.52) 50%, rgba(9,9,11,0.74) 100%)",
    fontHeading: "'Space Grotesk', system-ui, sans-serif",
    fontBody: "'Inter', system-ui, sans-serif",
  },
  "orange-confusion": {
    id: "orange-confusion",
    name: "Orange Confusion",
    description: "Clean white backdrop with 3D thinker & glossy orange question marks.",
    isLight: true,
    defaultBgImage: "backgrounds/peggy_marco-ask-1014060.jpg",
    bgObjectPosition: "center center",
    bgBase: "#FFFFFF",
    bgGradientA: "#FFF7ED",
    bgGradientB: "#FFFFFF",
    cardBg: "rgba(255, 255, 255, 0.90)",
    cardBorder: "rgba(234, 88, 12, 0.30)",
    cardShadow: "0 24px 60px rgba(234, 88, 12, 0.14)",
    textPrimary: "#18181B",
    textSecondary: "#3F3F46",
    textMuted: "#71717A",
    accent: "#EA580C",
    accentAlt: "#F59E0B",
    accentText: "#FFFFFF",
    badgeBg: "rgba(255, 247, 237, 0.95)",
    badgeText: "#C2410C",
    timerTrack: "rgba(24, 24, 27, 0.10)",
    timerUrgent: "#DC2626",
    revealBg: "linear-gradient(135deg, rgba(255, 237, 213, 0.96), rgba(254, 215, 170, 0.92))",
    revealBorder: "#EA580C",
    revealText: "#9A3412",
    scrimOverlay:
      "linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.06) 55%, rgba(255,255,255,0.22) 100%)",
    fontHeading: "'Space Grotesk', system-ui, sans-serif",
    fontBody: "'Inter', system-ui, sans-serif",
  },
  "neon-cyber": {
    id: "neon-cyber",
    name: "Neon Quiz",
    description: "High-energy deep navy with electric cyan & violet accents.",
    isLight: false,
    bgBase: "#060814",
    bgGradientA: "#0D1B3E",
    bgGradientB: "#1E0B36",
    cardBg: "rgba(12, 18, 42, 0.78)",
    cardBorder: "rgba(34, 211, 238, 0.35)",
    cardShadow: "0 24px 80px rgba(34, 211, 238, 0.12)",
    textPrimary: "#FFFFFF",
    textSecondary: "#E2E8F0",
    textMuted: "#94A3B8",
    accent: "#22D3EE",
    accentAlt: "#A855F7",
    accentText: "#050B18",
    badgeBg: "rgba(34, 211, 238, 0.14)",
    badgeText: "#67E8F9",
    timerTrack: "rgba(255, 255, 255, 0.14)",
    timerUrgent: "#F43F5E",
    revealBg: "linear-gradient(135deg, rgba(34, 211, 238, 0.22), rgba(168, 85, 247, 0.24))",
    revealBorder: "rgba(103, 232, 249, 0.85)",
    revealText: "#A5F3FC",
    scrimOverlay: "linear-gradient(180deg, rgba(6,8,20,0.45) 0%, rgba(6,8,20,0.72) 100%)",
    fontHeading: "'Space Grotesk', system-ui, sans-serif",
    fontBody: "'Inter', system-ui, sans-serif",
  },
  "cinematic-hybrid": {
    id: "cinematic-hybrid",
    name: "Cinematic Hybrid",
    description: "Weekend special: full-bleed spoiler-free scene image + frosted glass card.",
    isLight: false,
    defaultBgImage: "backgrounds/mystery-sample.jpg",
    bgObjectPosition: "center center",
    bgBase: "#05060A",
    bgGradientA: "#111827",
    bgGradientB: "#0B1120",
    cardBg: "rgba(10, 12, 20, 0.62)",
    cardBorder: "rgba(255, 255, 255, 0.22)",
    cardShadow: "0 30px 90px rgba(0, 0, 0, 0.65)",
    textPrimary: "#FFFFFF",
    textSecondary: "#E5E7EB",
    textMuted: "#B8C0CC",
    accent: "#FBBF24",
    accentAlt: "#38BDF8",
    accentText: "#090B12",
    badgeBg: "rgba(255, 255, 255, 0.14)",
    badgeText: "#FDE68A",
    timerTrack: "rgba(255, 255, 255, 0.18)",
    timerUrgent: "#F87171",
    revealBg: "linear-gradient(135deg, rgba(251, 191, 36, 0.28), rgba(245, 158, 11, 0.16))",
    revealBorder: "rgba(251, 191, 36, 0.88)",
    revealText: "#FEF3C7",
    scrimOverlay:
      "linear-gradient(180deg, rgba(5,6,10,0.38) 0%, rgba(5,6,10,0.58) 45%, rgba(5,6,10,0.82) 100%)",
    fontHeading: "'Space Grotesk', system-ui, sans-serif",
    fontBody: "'Inter', system-ui, sans-serif",
  },
};

// Spoiler-free ambient color tint per riddle category
export const CATEGORY_ACCENTS: Record<
  RiddleCategory,
  { orbA: string; orbB: string; label: string }
> = {
  mystery: { orbA: "rgba(245, 194, 107, 0.20)", orbB: "rgba(99, 102, 241, 0.22)", label: "MYSTERY" },
  logic: { orbA: "rgba(34, 211, 238, 0.22)", orbB: "rgba(59, 130, 246, 0.22)", label: "LOGIC" },
  nature: { orbA: "rgba(16, 185, 129, 0.22)", orbB: "rgba(14, 165, 233, 0.18)", label: "NATURE" },
  everyday: { orbA: "rgba(249, 115, 22, 0.20)", orbB: "rgba(234, 179, 8, 0.18)", label: "EVERYDAY" },
  wordplay: { orbA: "rgba(168, 85, 247, 0.22)", orbB: "rgba(236, 72, 153, 0.18)", label: "WORDPLAY" },
  mind: { orbA: "rgba(129, 140, 248, 0.22)", orbB: "rgba(45, 212, 191, 0.18)", label: "MIND" },
};
