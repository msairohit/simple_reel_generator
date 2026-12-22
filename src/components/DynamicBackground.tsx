import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const resolveAsset = (src?: string) => {
  if (!src) return undefined;
  return /^https?:|^data:|^file:/i.test(src) ? src : staticFile(src);
};
import { CATEGORY_ACCENTS, type ThemePreset } from "../themes";
import type { RiddleCategory } from "../types";

interface Props {
  theme: ThemePreset;
  category: RiddleCategory;
  backgroundImageSrc?: string;
}

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: (i * 53 + 17) % 100,
  y: (i * 37 + 11) % 100,
  size: 3 + (i % 5) * 2,
  speed: 0.18 + (i % 4) * 0.08,
  opacity: 0.14 + (i % 4) * 0.07,
}));

export const DynamicBackground: React.FC<Props> = ({
  theme,
  category,
  backgroundImageSrc,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const cat = CATEGORY_ACCENTS[category] || CATEGORY_ACCENTS.mind;
  const effectiveBg = backgroundImageSrc || theme.defaultBgImage;

  // Gentle Ken Burns drift so key props (lightbulb, dice, puzzle pieces) stay nicely framed
  const imgScale = interpolate(frame, [0, durationInFrames], [1.0, 1.06], {
    extrapolateRight: "clamp",
  });
  const imgTranslateY = interpolate(frame, [0, durationInFrames], [0, -14], {
    extrapolateRight: "clamp",
  });

  // Gentle organic drift for ambient gradient orbs
  const orb1X = Math.sin(frame / 75) * 45;
  const orb1Y = Math.cos(frame / 90) * 35;
  const orb2X = Math.cos(frame / 85) * 50;
  const orb2Y = Math.sin(frame / 70) * 40;

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bgBase, overflow: "hidden" }}>
      {effectiveBg ? (
        <>
          <Img
            src={resolveAsset(effectiveBg)!}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: theme.bgObjectPosition || "center center",
              transform: `scale(${imgScale}) translateY(${imgTranslateY}px)`,
            }}
          />
          <AbsoluteFill style={{ background: theme.scrimOverlay }} />
        </>
      ) : (
        <>
          {/* Layered category-tinted gradient wash */}
          <AbsoluteFill
            style={{
              background: `radial-gradient(circle at 22% 18%, ${theme.bgGradientA} 0%, transparent 58%), radial-gradient(circle at 82% 84%, ${theme.bgGradientB} 0%, ${theme.bgBase} 68%)`,
            }}
          />

          {/* Drifting spoiler-free atmospheric orbs */}
          <div
            style={{
              position: "absolute",
              top: 120,
              left: -120,
              width: 680,
              height: 680,
              borderRadius: "50%",
              background: theme.isLight ? "rgba(217, 78, 42, 0.08)" : cat.orbA,
              filter: "blur(90px)",
              transform: `translate(${orb1X}px, ${orb1Y}px)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 140,
              right: -140,
              width: 720,
              height: 720,
              borderRadius: "50%",
              background: theme.isLight ? "rgba(29, 78, 216, 0.06)" : cat.orbB,
              filter: "blur(100px)",
              transform: `translate(${orb2X}px, ${orb2Y}px)`,
            }}
          />

          {/* Subtle architectural grid */}
          <AbsoluteFill
            style={{
              backgroundImage: theme.isLight
                ? "linear-gradient(rgba(24,24,27,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(24,24,27,0.035) 1px, transparent 1px)"
                : "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
              backgroundSize: "72px 72px",
              maskImage:
                "radial-gradient(circle at 50% 50%, rgba(0,0,0,0.85) 25%, transparent 82%)",
              WebkitMaskImage:
                "radial-gradient(circle at 50% 50%, rgba(0,0,0,0.85) 25%, transparent 82%)",
            }}
          />
        </>
      )}

      {/* Subtle floating dust motes */}
      {PARTICLES.map((p) => {
        const yPos = (p.y - frame * p.speed * 0.25 + 200) % 100;
        const xDrift = Math.sin((frame + p.id * 20) / 48) * 14;
        return (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: `${p.x}%`,
              top: `${yPos}%`,
              width: p.size,
              height: p.size,
              borderRadius: "50%",
              backgroundColor: theme.isLight ? "#18181B" : "#FFFFFF",
              opacity: theme.isLight ? p.opacity * 0.35 : p.opacity,
              transform: `translateX(${xDrift}px)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};
