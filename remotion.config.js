import {Config} from '@remotion/cli/config';
// Needs a computer with a real graphics chip. On a Mac this renders through ANGLE/Metal.
Config.setChromiumOpenGlRenderer('angle');
Config.setDelayRenderTimeoutInMilliseconds(180000);
Config.setConcurrency(3);
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
