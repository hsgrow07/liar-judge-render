// copy into engine/, run: npx remotion bundle src/index.jsx --out-dir=build && node stills.mjs 0 12 30
// times are seconds; needs a stills/ folder
import {openBrowser,renderStill,selectComposition} from '@remotion/renderer';
import path from 'path';
const serveUrl=path.resolve(process.env.BUILD||'build');
const chromiumOptions={gl:process.env.GL||'swangle'};
const browser=await openBrowser('chrome',{browserExecutable:process.env.CHROME||null,chromiumOptions});
const composition=await selectComposition({serveUrl,id:'Film',inputProps:{samples:+(process.env.S||1),shutter:.5,sound:false},puppeteerInstance:browser,timeoutInMilliseconds:120000});
console.log('frames',composition.durationInFrames);
for(const t of process.argv.slice(2)){
  const s=Date.now();
  await renderStill({serveUrl,composition,inputProps:{samples:+(process.env.S||1),shutter:.5,sound:false},frame:Math.round(+t*composition.fps),output:`stills/${t}.jpg`,imageFormat:'jpeg',jpegQuality:88,puppeteerInstance:browser,chromiumOptions,timeoutInMilliseconds:120000,
    onBrowserLog:(l)=>{if(l.type==='error'||l.type==='warning')console.log('LOG',l.text.slice(0,300));}});
  console.log(t,(Date.now()-s)/1000+'s');
}
await browser.close({silent:true});
