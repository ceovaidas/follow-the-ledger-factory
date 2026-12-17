import React from "react";
import { Composition, registerRoot } from "remotion";
import { Story, calcMeta, type Timeline } from "./engine/Story";
import demo from "./demo.json";
const Root: React.FC = () => (
  <Composition id="Story" component={Story} defaultProps={demo as unknown as Timeline} calculateMetadata={calcMeta} durationInFrames={300} fps={30} width={1920} height={1080} />
);
registerRoot(Root);
