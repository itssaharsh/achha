// Plays the page in the installed Chrome, always the first choice, and keeps pictures: node test/look.mjs http://localhost:3000 <folder> [width height]
import { chromium } from 'playwright-core';
const [url, dir, w = 390, h = 844] = process.argv.slice(2);
const b = await chromium.launch({ channel: 'chrome', args: ['--disable-audio-output'] }), p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, isMobile: +w < 700, hasTouch: +w < 700 }), wide = new Set();
p.on('pageerror', (e) => console.log('ERROR', e.message)); p.on('response', (r) => { if (r.status() >= 400 || r.url().includes('/api/')) console.log(r.status(), r.url()); });
const check = async (at) => { const s = await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]); if (s[0] > 0 || (s[1] > 0 && at !== 'end')) wide.add(at + ' too wide by ' + s[0] + ', too tall by ' + s[1]); };
await p.goto(url + '/?ours'); await p.waitForTimeout(500); await check('start'); await p.screenshot({ path: dir + '/start-' + w + '.png' }); await p.click('#go');
for (let i = 1; i <= 16; i++) {
  await p.waitForFunction((i) => document.querySelector('#count').textContent.startsWith(i + ' /') && !document.querySelector('#choices').classList.contains('off'), i, { timeout: 15000 });
  await p.waitForTimeout(350); await check('beat ' + i); if ([1, 2, 7, 14].includes(i)) await p.screenshot({ path: dir + '/beat' + i + '-' + w + '.png' });
  await p.click('#choices button');
  if (await p.$('#next')) { await p.waitForSelector('#next:not([hidden])'); await p.waitForTimeout([2, 7, 14].includes(i) ? 1100 : 250); await check('told ' + i); if ([1, 2, 7, 14].includes(i)) await p.screenshot({ path: dir + '/told' + i + '-' + w + '.png' }); await p.click('#next'); }
}
await p.waitForSelector('#end:not([hidden])'); await p.waitForTimeout(800); await check('end'); await p.screenshot({ path: dir + '/end-' + w + '.png' }); console.log(await p.textContent('#score')); if (await p.isVisible('#crowd')) await p.locator('#crowd').screenshot({ path: dir + '/crowd-' + w + '.png' });
await p.click('#film'); await p.waitForTimeout(4300); await check('film'); await p.screenshot({ path: dir + '/film-' + w + '.png' }); await p.click('#leave');
console.log([...wide].join('\n') || 'fits the screen everywhere'); await b.close();
