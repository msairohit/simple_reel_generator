import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const resolveAsset = (src?: string) => {
  if (!src) return undefined;
  return /^https?:|^data:|^file:/i.test(src) ? src : staticFile(src);
};
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import { CATEGORY_ACCENTS, THEMES } from "../themes";
import type { ReelProps, ReelTimings } from "../types";
import { CountdownBar } from "./CountdownBar";
import { DynamicBackground } from "./DynamicBackground";

loadInter();
loadSpaceGrotesk();
loadPlayfair();

export function getDefaultTimings(timerSeconds = 12, fps = 30): ReelTimings {
  const hookEndFrame = Math.round(fps * 1.9);
  const riddleStartFrame = Math.round(fps * 0.6);
  const timerStartFrame = Math.round(fps * 5.2);
  const hintStartFrame = timerStartFrame + Math.round(fps * (timerSeconds * 0.48));
  const revealStartFrame = timerStartFrame + Math.round(fps * timerSeconds);
  const totalFrames = revealStartFrame + Math.round(fps * 4.2);

  return {
    hookEndFrame,
    riddleStartFrame,
    timerStartFrame,
    hintStartFrame,
    revealStartFrame,
    totalFrames,
  };
}

export const BrainGymReel: React.FC<ReelProps> = ({
  item,
  themeId,
  brandName = "MINDFUEL LAB",
  brandHandle = "@themindfuel.lab",
  backgroundImageSrc,
  audio,
  timings: propTimings,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = THEMES[themeId] || THEMES["bright-idea"];
  const cat = CATEGORY_ACCENTS[item.category] || CATEGORY_ACCENTS.mind;
  const timings = propTimings || getDefaultTimings(item.timerSeconds || 12, fps);

  const isRevealed = frame >= timings.revealStartFrame;
  const showHint = Boolean(item.hint) && frame >= timings.hintStartFrame;

  const headerIn = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const cardIn = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 15, stiffness: 110 },
  });
  const hintIn = spring({
    frame: Math.max(0, frame - timings.hintStartFrame),
    fps,
    config: { damping: 16, stiffness: 130 },
  });
  const revealIn = spring({
    frame: Math.max(0, frame - timings.revealStartFrame),
    fps,
    config: { damping: 12, stiffness: 130 },
  });

  const hookOpacity = interpolate(
    frame,
    [0, 12, timings.hookEndFrame + 18, timings.hookEndFrame + 38],
    [0, 1, 1, 0.72],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Choose readable font size dynamically based on riddle length
  const riddleLen = item.riddle.length;
  const riddleFontSize = riddleLen > 145 ? 46 : riddleLen > 105 ? 52 : 58;

  // Build tick frame positions (every second during the last 5s or full countdown)
  const tickFrames: number[] = [];
  for (let t = timings.timerStartFrame; t < timings.revealStartFrame; t += fps) {
    tickFrames.push(Math.round(t));
  }

  return (
    <AbsoluteFill>
      <DynamicBackground
        theme={theme}
        category={item.category}
        backgroundImageSrc={backgroundImageSrc}
      />

      {/* Audio layers (optional — cleanly skipped during silent theme previews) */}
      {audio?.riddleAudio && (
        <Sequence from={timings.riddleStartFrame}>
          <Audio src={resolveAsset(audio.riddleAudio)!} />
        </Sequence>
      )}
      {audio?.hintAudio && (
        <Sequence from={timings.hintStartFrame}>
          <Audio src={resolveAsset(audio.hintAudio)!} />
        </Sequence>
      )}
      {audio?.tickAudio &&
        tickFrames.map((tf) => (
          <Sequence key={tf} from={tf} durationInFrames={Math.round(fps * 0.25)}>
            <Audio src={resolveAsset(audio.tickAudio)!} volume={0.35} />
          </Sequence>
        ))}
      {audio?.revealAudio && (
        <Sequence from={timings.revealStartFrame}>
          <Audio src={resolveAsset(audio.revealAudio)!} volume={0.65} />
        </Sequence>
      )}
      {audio?.answerAudio && (
        <Sequence from={timings.revealStartFrame + Math.round(fps * 0.25)}>
          <Audio src={resolveAsset(audio.answerAudio)!} />
        </Sequence>
      )}

      {/* Safe-zone vertical layout for Instagram Reels (1080x1920) */}
      <AbsoluteFill
        style={{
          padding: "130px 76px 210px 76px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Top brand bar + category badges */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            transform: `translateY(${(1 - headerIn) * -28}px)`,
            opacity: headerIn,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: "50%",
                backgroundColor: theme.accent,
                boxShadow: `0 0 18px ${theme.accent}`,
              }}
            />
            <span
              style={{
                fontFamily: theme.fontHeading,
                fontSize: 28,
                fontWeight: 700,
                letterSpacing: "0.12em",
                color: theme.textPrimary,
              }}
            >
              {brandName}
            </span>
          </div>

          <div style={{ display: "flex", gap: 12 }}>
            <div
              style={{
                padding: "10px 22px",
                borderRadius: 999,
                backgroundColor: theme.badgeBg,
                border: `1px solid ${theme.cardBorder}`,
                color: theme.badgeText,
                fontFamily: theme.fontBody,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: "0.08em",
              }}
            >
              {cat.label}
            </div>
            <div
              style={{
                padding: "10px 20px",
                borderRadius: 999,
                backgroundColor: theme.isLight
                  ? "rgba(24,24,27,0.06)"
                  : "rgba(255,255,255,0.08)",
                color: theme.textSecondary,
                fontFamily: theme.fontBody,
                fontSize: 22,
                fontWeight: 600,
              }}
            >
              {item.difficulty.toUpperCase()}
            </div>
          </div>
        </div>

        {/* Center content stage */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 34,
            marginTop: -20,
          }}
        >
          {/* Hook pill */}
          <div
            style={{
              alignSelf: "center",
              padding: "14px 30px",
              borderRadius: 999,
              backgroundColor: theme.accent,
              color: theme.accentText,
              fontFamily: theme.fontHeading,
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: "0.02em",
              opacity: hookOpacity,
              boxShadow: `0 12px 32px ${theme.accent}44`,
            }}
          >
            {item.hook}
          </div>

          {/* Main Riddle Card */}
          <div
            style={{
              backgroundColor: theme.cardBg,
              border: `2px solid ${theme.cardBorder}`,
              borderRadius: 42,
              padding: "62px 54px",
              boxShadow: theme.cardShadow,
              backdropFilter: "blur(22px)",
              WebkitBackdropFilter: "blur(22px)",
              transform: `translateY(${(1 - cardIn) * 44}px) scale(${0.96 + cardIn * 0.04})`,
              opacity: cardIn,
              display: "flex",
              flexDirection: "column",
              gap: 38,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  fontFamily: theme.fontBody,
                  fontSize: 22,
                  fontWeight: 700,
                  letterSpacing: "0.18em",
                  color: theme.accent,
                  textTransform: "uppercase",
                }}
              >
                {item.id.replace("riddle-", "RIDDLE #")}
              </span>
              <span
                style={{
                  fontFamily: theme.fontBody,
                  fontSize: 22,
                  color: theme.textMuted,
                }}
              >
                {brandHandle}
              </span>
            </div>

            <div
              style={{
                fontFamily: theme.fontHeading,
                fontSize: riddleFontSize,
                lineHeight: 1.32,
                fontWeight: 700,
                color: theme.textPrimary,
                letterSpacing: "-0.015em",
              }}
            >
              {item.riddle}
            </div>

            {/* Subtle divider + Countdown */}
            {!isRevealed && (
              <div style={{ paddingTop: 12 }}>
                <CountdownBar
                  theme={theme}
                  startFrame={timings.timerStartFrame}
                  endFrame={timings.revealStartFrame}
                />
              </div>
            )}
          </div>

          {/* Hint Card (slides in halfway through the timer) */}
          {showHint && !isRevealed && (
            <div
              style={{
                padding: "28px 36px",
                borderRadius: 28,
                backgroundColor: theme.isLight
                  ? "rgba(255,255,255,0.88)"
                  : "rgba(255,255,255,0.08)",
                border: `1px solid ${theme.cardBorder}`,
                backdropFilter: "blur(16px)",
                transform: `translateY(${(1 - hintIn) * 28}px)`,
                opacity: hintIn,
              }}
            >
              <div
                style={{
                  fontFamily: theme.fontBody,
                  fontSize: 22,
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: theme.accent,
                  textTransform: "uppercase",
                  marginBottom: 8,
                }}
              >
                HINT
              </div>
              <div
                style={{
                  fontFamily: theme.fontBody,
                  fontSize: 32,
                  lineHeight: 1.35,
                  color: theme.textSecondary,
                  fontWeight: 500,
                }}
              >
                {item.hint}
              </div>
            </div>
          )}

          {/* Answer Reveal Card */}
          {isRevealed && (
            <div
              style={{
                padding: "42px 48px",
                borderRadius: 34,
                background: theme.revealBg,
                border: `2.5px solid ${theme.revealBorder}`,
                backdropFilter: "blur(18px)",
                transform: `scale(${0.86 + revealIn * 0.14})`,
                opacity: revealIn,
                textAlign: "center",
                boxShadow: theme.cardShadow,
              }}
            >
              <div
                style={{
                  fontFamily: theme.fontBody,
                  fontSize: 24,
                  fontWeight: 700,
                  letterSpacing: "0.22em",
                  color: theme.accent,
                  textTransform: "uppercase",
                  marginBottom: 14,
                }}
              >
                ANSWER
              </div>
              <div
                style={{
                  fontFamily: theme.fontHeading,
                  fontSize: 68,
                  fontWeight: 700,
                  color: theme.revealText,
                  lineHeight: 1.15,
                  letterSpacing: "-0.02em",
                }}
              >
                {item.answer}
              </div>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 16,
            opacity: 0.9,
          }}
        >
          <div
            style={{
              padding: "16px 34px",
              borderRadius: 999,
              backgroundColor: theme.isLight
                ? "rgba(24,24,27,0.06)"
                : "rgba(255,255,255,0.08)",
              border: `1px solid ${theme.cardBorder}`,
              fontFamily: theme.fontBody,
              fontSize: 26,
              fontWeight: 600,
              color: theme.textSecondary,
              textAlign: "center",
              lineHeight: 1.3,
              maxWidth: 880,
            }}
          >
            {isRevealed
              ? "Got it right? Comment below, share with friends & follow for more"
              : "Pause and comment your guess before time runs out to check later"}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
