import React from 'react';
import {registerRoot,Composition} from 'remotion';
import {Film} from './Video';
import {DUR} from './world/film';
const FPS=60;
registerRoot(()=><Composition id="Film" component={Film} width={720} height={1280} fps={FPS} durationInFrames={Math.round(DUR*FPS)} defaultProps={{samples:8,shutter:.5,sound:true}}/>);
