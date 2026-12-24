// Plays the page from the first tap to the end, always the first choice, and keeps pictures: node test/look.mjs http://localhost:3000 <folder> [width height]
// ENGINE=webkit plays it in Safari's engine instead of the installed Chrome (npx playwright-core install --with-deps webkit).
import { chromium, webkit } from 'playwright-core';
const [url, dir, w = 390, h = 844] = process.argv.slice(2), safari = process.env.ENGINE === 'webkit';
const b = await (safari ? webkit.launch() : chromium.launch({ channel: 'chrome', args: ['--disable-audio-output'] })), p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, isMobile: +w < 700, hasTouch: +w < 700 }), wide = new Set();
p.on('pageerror', (e) => console.log('ERROR', e.message)); p.on('response', (r) => { if (r.status() >= 400 || r.url().includes('/api/')) console.log(r.status(), r.url()); });
// Watches every sound: a phone lets an element sound by itself only if its first play() was inside a tap, and two must never sound at once.
await p.addInitScript(() => {
  const all = new Set(), play = HTMLMediaElement.prototype.play, w = (window.watch = { most: 0, firstInTap: [], started: [] });
  HTMLMediaElement.prototype.play = function () { if (!all.has(this)) { all.add(this); w.firstInTap.push(navigator.userActivation?.isActive ?? 'not known'); this.addEventListener('playing', () => w.started.push([this.src.split('/').at(-1), performance.now()])); } return play.call(this); };
  setInterval(() => { w.most = Math.max(w.most, [...all].filter((a) => !a.paused && !a.ended && a.currentTime > 0).length); }, 15);
});
const check = async (at) => { const s = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]); if (s[0] > 0 || (s[1] > 0 && at !== 'end')) wide.add(at + ' too wide by ' + s[0] + ', too tall by ' + s[1]); };
await p.goto(url + '/?ours'); await p.waitForTimeout(500); await check('start'); await p.screenshot({ path: dir + '/start-' + w + '.png' }); await p.click('#go'); const tapped = await p.evaluate(() => performance.now());
for (let i = 1; i <= 16; i++) {
  await p.waitForFunction((i) => document.querySelector('#count').textContent.startsWith(i + ' /') && !document.querySelector('#choices').classList.contains('off'), i, { timeout: 15000 });
  await p.waitForTimeout(350); await check('beat ' + i); if ([1, 2, 7, 14].includes(i)) await p.screenshot({ path: dir + '/beat' + i + '-' + w + '.png' });
  if (i === 1) console.log('first word', Math.round((await p.evaluate(() => watch.started.find(([s]) => s === '1.mp3')[1])) - tapped), 'ms after the only tap');
  await p.click('#choices button');
  if (await p.$('#next')) { await p.waitForSelector('#next:not([hidden])'); if (i === 3) for (const x of ['#word', '#choices button:nth-child(3)', '#word', '#choices button:nth-child(2)']) await p.click(x); await p.waitForTimeout([2, 7, 14].includes(i) ? 1100 : 250); await check('told ' + i); if ([1, 2, 7, 14].includes(i)) await p.screenshot({ path: dir + '/told' + i + '-' + w + '.png' }); await p.click('#next'); }
}
await p.waitForSelector('#end:not([hidden])'); await p.waitForTimeout(800); await check('end'); await p.screenshot({ path: dir + '/end-' + w + '.png' }); console.log(await p.textContent('#score')); if (await p.isVisible('#crowd')) await p.locator('#crowd').screenshot({ path: dir + '/crowd-' + w + '.png' });
const before = await p.evaluate(() => watch.started.length); await p.click('#film'); await p.waitForTimeout(4300); await check('film'); await p.screenshot({ path: dir + '/film-' + w + '.png' }); await p.waitForSelector('#end:not([hidden])', { timeout: 120000 });
const { most, firstInTap, started } = await p.evaluate(() => watch); console.log('the whole story in one go:', started.length - before, 'clips after one tap'); console.log('sounds at once, at most:', most, '| elements that sound:', firstInTap.length, '| first play inside a tap:', firstInTap.join(', '));
console.log([...wide].join('\n') || 'fits the screen everywhere'); await b.close();
