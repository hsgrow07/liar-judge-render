const {Config}=require('@remotion/cli/config');
Config.setChromiumOpenGlRenderer('angle'); // uses the graphics card. On a Linux server without one, use 'swangle'
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCrf(17);
Config.setDelayRenderTimeoutInMilliseconds(180000);
