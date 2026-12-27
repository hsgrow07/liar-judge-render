import {execSync} from 'node:child_process';
import fs from 'node:fs';
const shard = Number(process.env.SHARD), shards = Number(process.env.SHARDS);
const fps = Number(process.env.FPS || 60), samples = Number(process.env.SAMPLES || 8);
const total = Math.round(204.4 * fps), chunk = 60;
const per = Math.ceil(total / shards);
const start = shard * per, end = Math.min(total, start + per);
fs.mkdirSync('parts', {recursive: true});
for (let a = start, i = Math.floor(a / chunk); a < end; a += chunk, i++) {
  const b = Math.min(end, a + chunk) - 1;
  const out = `../parts/part_${String(i).padStart(4,'0')}.ts`;
  if (fs.existsSync(out) && fs.statSync(out).size > 10000) continue;
  const props = JSON.stringify({samples, shutter: 0.5, sound: false});
  execSync(`npx remotion render /tmp/bundle Film ${out} --frames=${a}-${b} --gl=swangle --concurrency=4 --scale=1.5 --codec=h264-ts --x264-preset=veryfast --crf=17 --muted --image-format=jpeg --jpeg-quality=90 --props='${props}' --timeout=600000 --log=error`, {cwd: 'liar-cant-judge', stdio: 'inherit'});
  console.log(`shard ${shard} chunk ${i} done`);
}
