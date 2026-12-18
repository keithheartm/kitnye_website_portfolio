/* Lightweight structural verification; no npm dependencies required. */
import { readFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const html = await readFile(resolve(root, 'index.html'), 'utf8');
const css = await readFile(resolve(root, 'css/portfolio.css'), 'utf8');
assert(html.includes('<span class="brand-name">keith<span>heartm</span></span>'), 'Updated keithheartm wordmark');
assert(!/[↗↓↑←✳◫⌁♍◇⌘×]/u.test(html), 'No decorative text glyphs remain');
assert([...html.matchAll(/<use href="#icon-/g)].length >= 35, 'Reusable icons cover all controls and decorative symbols');
assert(css.includes('prefers-reduced-motion: reduce') && css.includes('scale(.98)') && css.includes('@keyframes control-reveal'), 'Shared accessible hover and press animation');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
assert.equal(new Set(ids).size, ids.length, 'No duplicate HTML IDs');
for (const match of html.matchAll(/\bhref="#([^"]+)"/g)) assert(ids.includes(match[1]), 'Missing section: ' + match[1]);
for (const match of html.matchAll(/\b(?:aria-controls|aria-labelledby)="([^"]+)"/g)) {
    for (const id of match[1].split(' ')) assert(ids.includes(id), 'Missing referenced ID: ' + id);
}
assert.equal([...html.matchAll(/<link\b[^>]*href="css\/portfolio\.css"[^>]*>/g)].length, 1, 'Exactly one portfolio stylesheet');
assert.equal([...html.matchAll(/<script\b[^>]*src="js\/portfolio\.js"[^>]*>/g)].length, 1, 'Exactly one portfolio script');
assert.equal([...html.matchAll(/data-skill-view="/g)].length, 4, 'All four skill categories');
assert.equal([...html.matchAll(/data-certificate-title="/g)].length, 9, 'All nine certificates');
for (const match of html.matchAll(/\b(?:href|src)="((?:images|css|js)\/[^"]+|favicon\.png)"/g)) await access(resolve(root, match[1]));
assert(html.includes('mailto:keithheartm@gmail.com'), 'Confirmed contact email');
assert(html.includes('https://github.com/keithheartm'), 'Confirmed GitHub');
console.log('PASS: unique IDs, section anchors, accessibility references, one CSS/JS, 4 skill groups, 9 certificates, contact links and local assets.');
