import React from 'react';
import {Composition} from 'remotion';
import {Look} from './Look';
import {Ep01,Cover} from './Ep01';
import {TOTAL,FPS} from './common';
import {Scene} from './Scene';
import {AbsoluteFill,getInputProps} from 'remotion';
const ShotOnly=()=><AbsoluteFill style={{background:'#000'}}><Scene frame={Number(getInputProps().sf??299)}/></AbsoluteFill>;
export const Root = () => (<>
  <Composition id="Look" component={Look} width={1080} height={1920} fps={30} durationInFrames={300} />
  <Composition id="Ep01" component={Ep01} width={1080} height={1920} fps={FPS} durationInFrames={TOTAL} />
  <Composition id="ShotOnly" component={ShotOnly} width={1080} height={1920} fps={30} durationInFrames={1} />
  <Composition id="Cover" component={Cover} width={1080} height={1920} fps={30} durationInFrames={1} />
</>);
