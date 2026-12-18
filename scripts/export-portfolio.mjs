/* Export a fresh Cloudflare Pages upload from the canonical website source. */
import { cp, mkdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const project = fileURLToPath(new URL('../', import.meta.url));
const src = resolve(project, 'public');
const dst = resolve(project, 'cloudflare-deploy');
const files = ['index.html', 'favicon.png', 'robots.txt', 'css', 'js', 'images'];
try {
    await stat(dst);
    console.error('cloudflare-deploy already exists. Move or remove the previous generated export before rebuilding.');
    process.exit(1);
} catch (e) {
    if (e.code !== 'ENOENT') throw e;
}
await mkdir(dst);
for (const file of files) {
    await cp(resolve(src, file), resolve(dst, file), { recursive: true });
}
console.log('Cloudflare upload ready: cloudflare-deploy/');
