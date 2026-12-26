// Makes the 640 px copies of the product photos that phones load.
// Run `npm run photos` on a Mac after adding or changing a photo in src/assets/products/.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync } from 'node:fs';

const from = 'src/assets/products';
const to = `${from}/small`;

rmSync(to, { recursive: true, force: true });
mkdirSync(to);
const photos = readdirSync(from).filter((name) => /\.(jpe?g|png|webp)$/i.test(name));
for (const name of photos) {
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '72', '--resampleWidth', '640', `${from}/${name}`, '--out', `${to}/${name.replace(/\.\w+$/, '')}.jpg`], { stdio: 'ignore' });
}
console.log(`${photos.length} small photos written to ${to}`);
