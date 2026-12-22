import React from "react";
import { Composition } from "remotion";
import { H, Timeline, W } from "./timeline";
import { BrainNight } from "./cartoon/BrainNight";
import brain from "../public/brain_night/timeline.json";
import brainEn from "../public/brain_night_en/timeline.json";
import { Doorway } from "./cartoon/Doorway";
import doorway from "../public/doorway/timeline.json";
import { PaperCut, DURATION as CUTDUR } from "./pixel/PaperCut";
import { Earworm } from "./cartoon/Earworm";
import earworm from "../public/earworm/timeline.json";
import { BeeSting, DURATION as BEEDUR } from "./pixel/BeeSting";
import { OnionTears, DURATION as ONIONDUR } from "./pixel/OnionTears";
import { GrowForever, DURATION as GROWDUR } from "./pixel/GrowForever";
import { SaturnFall, DURATION as SATDUR } from "./pixel/SaturnFall";
import { GravityDouble, TL } from "./whatif3d/GravityDouble";
import gravity from "../public/gravity/timeline.json";
import { Double3D } from "./whatif3d/Doubles";
import shrinkTl from "../public/shrink/timeline.json";
import windTl from "../public/wind/timeline.json";
import floodTl from "../public/flood/timeline.json";
import speedTl from "../public/speed/timeline.json";
import { CHATS, GymChat } from "./gym/GymChat";
import { Kind, Lesson } from "./gym/Lesson";
import squatTl from "../public/squat/timeline.json";
import pushupTl from "../public/pushup/timeline.json";
import curlTl from "../public/curl/timeline.json";
import lungeTl from "../public/lunge/timeline.json";
import pressTl from "../public/press/timeline.json";
import lateralTl from "../public/lateral/timeline.json";
import rdlTl from "../public/rdl/timeline.json";
import plankTl from "../public/plank/timeline.json";
import rowTl from "../public/row/timeline.json";
import frontraiseTl from "../public/frontraise/timeline.json";
import { AsteroidRain, DURATION as ASTDUR } from "./pixel/AsteroidRain";
import { NukeSun, DURATION as NUKEDUR } from "./pixel/NukeSun";
import { EndOfTime, DURATION as ENDDUR } from "./pixel/EndOfTime";
import { Thumb } from "./Thumbs";
import { PixelBite, FPS as PFPS, DURATION as PDUR } from "./pixel/PixelBite";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="BrainNight" component={BrainNight} durationInFrames={(brain as unknown as Timeline).frames} fps={30} width={W} height={H}
      defaultProps={{ tl: brain as unknown as Timeline, story: "brain_night" }} />
    <Composition id="BrainNightEN" component={BrainNight} durationInFrames={(brainEn as unknown as Timeline).frames} fps={30} width={W} height={H}
      defaultProps={{ tl: brainEn as unknown as Timeline, story: "brain_night_en", lang: "en" as const }} />
    <Composition id="PixelBite" component={PixelBite} durationInFrames={PFPS * PDUR} fps={PFPS} width={W} height={H} />
    <Composition id="Doorway" component={Doorway} durationInFrames={(doorway as unknown as Timeline).frames} fps={30} width={W} height={H}
      defaultProps={{ tl: doorway as unknown as Timeline, story: "doorway" }} />
    <Composition id="PaperCut" component={PaperCut} durationInFrames={PFPS * CUTDUR} fps={PFPS} width={W} height={H} />
    <Composition id="Earworm" component={Earworm} durationInFrames={(earworm as unknown as Timeline).frames} fps={30} width={W} height={H}
      defaultProps={{ tl: earworm as unknown as Timeline, story: "earworm" }} />
    <Composition id="BeeSting" component={BeeSting} durationInFrames={PFPS * BEEDUR} fps={PFPS} width={W} height={H} />
    <Composition id="OnionTears" component={OnionTears} durationInFrames={PFPS * ONIONDUR} fps={PFPS} width={W} height={H} />
    <Composition id="GrowForever" component={GrowForever} durationInFrames={PFPS * GROWDUR} fps={PFPS} width={W} height={H} />
    <Composition id="SaturnFall" component={SaturnFall} durationInFrames={PFPS * SATDUR} fps={PFPS} width={W} height={H} />
    <Composition id="GravityDouble" component={GravityDouble} durationInFrames={(gravity as TL).frames} fps={30} width={W} height={H} defaultProps={{ tl: gravity as TL, story: "gravity" }} />
    {([["squat", squatTl], ["pushup", pushupTl], ["curl", curlTl], ["lunge", lungeTl], ["press", pressTl], ["lateral", lateralTl], ["rdl", rdlTl], ["plank", plankTl], ["row", rowTl], ["frontraise", frontraiseTl]] as [Kind, TL][]).map(([k, l]) => <Composition key={k} id={`Lesson-${k}`} component={Lesson} durationInFrames={l.frames} fps={30} width={W} height={H} defaultProps={{ kind: k, tl: l }} />)}
    {Object.entries({ shrink: shrinkTl, wind: windTl, flood: floodTl, speed: speedTl }).map(([id, l]) => <Composition key={id} id={`Double-${id}`} component={Double3D} durationInFrames={(l as TL).frames} fps={30} width={W} height={H} defaultProps={{ id, tl: l as TL }} />)}
    {Object.keys(CHATS).map((id) => <Composition key={id} id={`GymChat-${id}`} component={GymChat} durationInFrames={CHATS[id].dur * 30} fps={30} width={W} height={H} defaultProps={{ id }} />)}
    <Composition id="AsteroidRain" component={AsteroidRain} durationInFrames={PFPS * ASTDUR} fps={PFPS} width={W} height={H} />
    <Composition id="NukeSun" component={NukeSun} durationInFrames={PFPS * NUKEDUR} fps={PFPS} width={W} height={H} />
    <Composition id="EndOfTime" component={EndOfTime} durationInFrames={PFPS * ENDDUR} fps={PFPS} width={W} height={H} />
    {(["brain_night", "doorway", "pixel_bite", "paper_cut", "earworm", "bee_sting", "onion_tears", "grow_forever", "saturn_fall", "asteroid_rain", "nuke_sun", "end_of_time"] as const).map((id) => (
      <Composition key={id} id={`Thumb-${id.replace(/_/g, "-")}`} component={Thumb} durationInFrames={1} fps={30} width={W} height={H} defaultProps={{ id }} />
    ))}
  </>
);
