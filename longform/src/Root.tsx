import React from "react";
import { Composition, staticFile } from "remotion";
import { LandlordTutorial } from "./Video";
import timing from "./timing.json";

const fontCss = `
@font-face { font-family: Montserrat; src: url(${staticFile("fonts/Montserrat-Regular.ttf")}); font-weight: 400; }
@font-face { font-family: Montserrat; src: url(${staticFile("fonts/Montserrat-Bold.ttf")}); font-weight: 700; }
@font-face { font-family: Montserrat; src: url(${staticFile("fonts/Montserrat-ExtraBold.ttf")}); font-weight: 800; }
`;

export const Root: React.FC = () => (
  <>
    <style>{fontCss}</style>
    <Composition
      id="LandlordTutorial"
      component={LandlordTutorial}
      durationInFrames={Math.ceil(timing.totalDur * 30)}
      fps={30}
      width={1920}
      height={1080}
    />
  </>
);
