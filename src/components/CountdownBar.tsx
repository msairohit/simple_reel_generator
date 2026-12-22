import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { ThemePreset } from "../themes";

interface Props {
  theme: ThemePreset;
  startFrame: number;
  endFrame: number;
}

export const CountdownBar: React.FC<Props> = ({ theme, startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const totalFrames = Math.max(1, endFrame - startFrame);
  const elapsed = Math.max(0, Math.min(totalFrames, frame - startFrame));
  const progress = 1 - elapsed / totalFrames;
  const remainingSeconds = Math.max(0, Math.ceil((endFrame - frame) / fps));
  const isUrgent = frame >= startFrame && remainingSeconds <= 3 && remainingSeconds > 0;
  const barColor = isUrgent ? theme.timerUrgent : theme.accent;

  const pulse = isUrgent
    ? 1 + Math.sin(((frame - startFrame) / fps) * Math.PI * 4) * 0.045
    : 1;

  const opacity = interpolate(frame, [startFrame - 8, startFrame + 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (frame < startFrame - 8) {
    return null;
  }

  return (
    <div style={{ width: "100%", opacity }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <span
          style={{
            fontFamily: theme.fontBody,
            fontSize: 24,
            fontWeight: 600,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: theme.textMuted,
          }}
        >
          {remainingSeconds > 0 ? "Think fast" : "Time's up"}
        </span>
        <div
          style={{
            minWidth: 74,
            padding: "8px 20px",
            borderRadius: 999,
            backgroundColor: isUrgent ? theme.timerUrgent : theme.badgeBg,
            color: isUrgent ? "#FFFFFF" : theme.badgeText,
            fontFamily: theme.fontHeading,
            fontSize: 32,
            fontWeight: 700,
            textAlign: "center",
            transform: `scale(${pulse})`,
            boxShadow: isUrgent ? `0 0 28px ${theme.timerUrgent}88` : "none",
          }}
        >
          {remainingSeconds > 0 ? `${remainingSeconds}s` : "0s"}
        </div>
      </div>

      <div
        style={{
          width: "100%",
          height: 14,
          borderRadius: 999,
          backgroundColor: theme.timerTrack,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${Math.max(0, Math.min(100, progress * 100))}%`,
            height: "100%",
            borderRadius: 999,
            background: isUrgent
              ? theme.timerUrgent
              : `linear-gradient(90deg, ${theme.accentAlt}, ${theme.accent})`,
            boxShadow: `0 0 18px ${barColor}66`,
          }}
        />
      </div>
    </div>
  );
};
