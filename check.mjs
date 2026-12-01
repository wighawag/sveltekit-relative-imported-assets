// Prints the two <img> of the prerendered nested page, and fails if the
// imported one is not relative like the other.
import {readFileSync} from 'node:fs';
const html = readFileSync('build/nested/page/index.html', 'utf8');
const imgs = [...html.matchAll(/<img [^>]*>/g)].map((m) => m[0]);
for (const img of imgs) console.log(img);
const absolute = imgs.filter((img) => / src="\//.test(img));
if (absolute.length) {
	console.error(`\n${absolute.length} <img> with a root-absolute src, which leaves an unknown base`);
	process.exit(1);
}
