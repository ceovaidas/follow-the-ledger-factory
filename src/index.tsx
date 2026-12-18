import React from "react";
import { Composition, registerRoot } from "remotion";
import { Story, calcMeta, type Timeline } from "./engine/Story";
import { FilmComp, calcFilm, type Film } from "./illus/Film";
import demo from "./demo.json";
import demoFilm from "./demo_film.json";
import { ToonComp, calcToon, type Toon } from "./toon/Toon";
import demoToon from "./demo_toon.json";
const Root: React.FC = () => (<>
  <Composition id="Story" component={Story} defaultProps={demo as unknown as Timeline} calculateMetadata={calcMeta} durationInFrames={300} fps={30} width={1920} height={1080} />
  <Composition id="Film" component={FilmComp} defaultProps={demoFilm as unknown as Film} calculateMetadata={calcFilm} durationInFrames={300} fps={30} width={1920} height={1080} />
  <Composition id="Toon" component={ToonComp} defaultProps={demoToon as unknown as Toon} calculateMetadata={calcToon} durationInFrames={300} fps={30} width={1920} height={1080} />
</>);
registerRoot(Root);
