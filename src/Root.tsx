import React from "react";
import { Composition } from "remotion";
import riddlesData from "../data/riddles.json";
import { BrainGymReel, getDefaultTimings } from "./components/BrainGymReel";
import type { BrainGymItem, ReelProps } from "./types";

const sampleRiddle = (riddlesData as BrainGymItem[])[0];
const FPS = 30;
const defaultTimings = getDefaultTimings(sampleRiddle.timerSeconds || 12, FPS);

export const RemotionRoot: React.FC = () => {
  const baseProps: Omit<ReelProps, "themeId"> = {
    item: sampleRiddle,
    brandName: "MINDFUEL LAB",
    brandHandle: "@themindfuel.lab",
    timings: defaultTimings,
  };

  const calcMeta = ({ props }: { props: ReelProps }) => ({
    durationInFrames:
      props.timings?.totalFrames ??
      getDefaultTimings(props.item.timerSeconds || 12, FPS).totalFrames,
  });

  return (
    <>
      <Composition
        id="BrightIdea"
        component={BrainGymReel}
        durationInFrames={defaultTimings.totalFrames}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ ...baseProps, themeId: "bright-idea" }}
        calculateMetadata={calcMeta}
      />
      <Composition
        id="PuzzleBlue"
        component={BrainGymReel}
        durationInFrames={defaultTimings.totalFrames}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ ...baseProps, themeId: "puzzle-blue" }}
        calculateMetadata={calcMeta}
      />
      <Composition
        id="DreamDice"
        component={BrainGymReel}
        durationInFrames={defaultTimings.totalFrames}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ ...baseProps, themeId: "dream-dice" }}
        calculateMetadata={calcMeta}
      />
      <Composition
        id="MonoMystery"
        component={BrainGymReel}
        durationInFrames={defaultTimings.totalFrames}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ ...baseProps, themeId: "mono-mystery" }}
        calculateMetadata={calcMeta}
      />
      <Composition
        id="OrangeConfusion"
        component={BrainGymReel}
        durationInFrames={defaultTimings.totalFrames}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ ...baseProps, themeId: "orange-confusion" }}
        calculateMetadata={calcMeta}
      />
      <Composition
        id="NeonCyber"
        component={BrainGymReel}
        durationInFrames={defaultTimings.totalFrames}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ ...baseProps, themeId: "neon-cyber" }}
        calculateMetadata={calcMeta}
      />
      <Composition
        id="CinematicHybrid"
        component={BrainGymReel}
        durationInFrames={defaultTimings.totalFrames}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ ...baseProps, themeId: "cinematic-hybrid" }}
        calculateMetadata={calcMeta}
      />
    </>
  );
};
