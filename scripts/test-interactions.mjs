/* DOM-state unit checks for the portfolio JS. These do not replace browser tests. */
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

class Target {
  constructor(id = '') {
    this.id = id;
    this.hidden = false;
    this.attributes = new Map();
    this.listeners = new Map();
    this.classes = new Set();
    this.classList = {
      add: name => this.classes.add(name),
      toggle: (name, on) => on ? this.classes.add(name) : this.classes.delete(name),
      contains: name => this.classes.has(name),
    };
    this.dataset = {};
    this.children = [];
  }
  setAttribute(key, value) { this.attributes.set(key, String(value)); }
  getAttribute(key) { return this.attributes.get(key) ?? null; }
  removeAttribute(key) { this.attributes.delete(key); if (key === 'src') delete this.src; }
  addEventListener(name, callback) {
    const list = this.listeners.get(name) ?? [];
    list.push(callback); this.listeners.set(name, list);
  }
  fire(name, more = {}) {
    const event = { target: this, preventDefault() { this.prevented = true; }, ...more };
    for (const callback of this.listeners.get(name) ?? []) callback(event);
    return event;
  }
  contains(target) { return target === this || this.children.includes(target); }
  focus() { this.focused = true; }
  scrollIntoView() { this.scrolled = true; }
  getBoundingClientRect() { return { top: this.top ?? 0, left: 10, right: 90, bottom: 90 }; }
}
const ids = ['home','about','skills','projects','credentials','experience','contact'];
const sections = ids.map((id, i) => Object.assign(new Target(id), { top: i * 800 }));
const navLinks = ids.map(id => Object.assign(new Target(), { hash: '#' + id }));
const navigation = new Target('main-navigation');
navigation.children = navLinks;
navigation.querySelectorAll = () => navLinks;
const toggle = new Target();
const keys = ['programming','tools','capabilities','professional'];
const cards = keys.map(name => {
  const card = new Target();
  card.setAttribute('aria-controls', 'skillDetail-' + name);
  return card;
});
const panels = keys.map(name => {
  const panel = new Target('skillDetail-' + name);
  panel.heading = new Target();
  panel.back = new Target();
  panel.querySelector = key => key === 'h3' ? panel.heading : panel.back;
  return panel;
});
const overview = new Target('skillsOverview');
overview.querySelectorAll = () => cards;
const preview = new Target('certificatePreview');
const previewImage = new Target('certificatePreviewImage');
const previewTitle = new Target('certificateModalTitle');
const original = new Target('certificateOriginal');
const error = new Target();
const close = new Target();
preview.querySelector = key => key === '.preview-error' ? error : close;
preview.showModal = () => { preview.open = true; };
preview.close = () => { preview.open = false; preview.fire('close'); };
const cert = Object.assign(new Target(), { href: 'images/certificate-01.png', dataset: { certificateTitle: 'Certificate 1' } });
const certificateLinks = [cert];
const year = new Target('copyright-year');
const doc = new Target();
doc.documentElement = Object.assign(new Target(), { scrollHeight: 6000 });
doc.getElementById = id => [navigation, overview, ...sections, ...panels, preview, previewImage, previewTitle, original, year].find(el => el.id === id);
doc.querySelector = query => query === '.menu-toggle' ? toggle : { offsetHeight: 78 };
doc.querySelectorAll = query => query === '.skill-panel' ? panels : certificateLinks;
const mobile = Object.assign(new Target(), { matches: true });
const win = Object.assign(new Target(), { matchMedia: query => query.includes('max-width') ? mobile : { matches: true }, scrollY: 0, innerHeight: 800 });
vm.runInNewContext(await readFile(new URL('../public/js/portfolio.js', import.meta.url), 'utf8'), {
  document: doc, window: win, requestAnimationFrame: fn => fn(), Date,
});
assert.equal(toggle.hidden, false);
toggle.fire('click');
assert.equal(toggle.getAttribute('aria-expanded'), 'true');
assert(navigation.classes.has('is-open'));
doc.fire('keydown', { key: 'Escape' });
assert.equal(toggle.getAttribute('aria-expanded'), 'false');
assert(toggle.focused);
toggle.fire('click');
navLinks[3].fire('click');
assert(!navigation.classes.has('is-open'));
mobile.matches = false;
mobile.fire('change');
assert.equal(toggle.hidden, true);
assert.equal(navLinks[0].getAttribute('aria-current'), 'location');
sections[0].top = -2510;
sections[1].top = -1700;
sections[2].top = -810;
sections[3].top = 80;
win.fire('scroll');
assert.equal(navLinks[3].getAttribute('aria-current'), 'location');
assert.equal(navLinks[0].getAttribute('aria-current'), null);
assert(!overview.hidden && panels.every(p => p.hidden));
cards.forEach((card, i) => {
  card.fire('click');
  assert(overview.hidden);
  assert.equal(panels.filter(p => !p.hidden).length, 1);
  assert.equal(panels[i].hidden, false);
  assert(panels[i].heading.focused);
  panels[i].back.fire('click');
  assert(!overview.hidden && panels.every(p => p.hidden));
  assert(card.focused);
});
assert(cert.fire('click').prevented);
assert(preview.open);
assert.equal(previewTitle.textContent, 'Certificate 1');
assert.equal(previewImage.src, cert.href);
assert.equal(previewImage.alt, 'Certificate 1');
assert.equal(original.href, cert.href);
previewImage.fire('error');
assert(previewImage.hidden && !error.hidden);
close.fire('click');
assert(!preview.open);
assert(cert.focused);
assert.equal(previewImage.src, undefined);
cert.fire('click');
assert(!previewImage.hidden && error.hidden);
preview.fire('click', { clientX: 0, clientY: 0 });
assert(!preview.open);
assert.equal(year.textContent, new Date().getFullYear());
console.log('PASS: simulated mobile navigation, active section, all skill-category transitions, certificate preview/error/close, and year.');
