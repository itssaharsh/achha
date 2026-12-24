// The picture a chat shows beside the link: node scripts/preview.mjs (needs the local server)
import { chromium } from 'playwright-core';
const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.goto('http://localhost:' + (process.env.PORT ?? 3000));
await p.setContent(`<html lang="hi"><head><base href="http://localhost:${process.env.PORT ?? 3000}/"><link rel="stylesheet" href="/style.css"><style>body{width:1200px;height:630px;padding:44px 60px;display:grid;grid-template-columns:600px 1fr;gap:50px;align-items:center}.chat{padding:0;gap:12px}.chat p{font-size:calc(var(--z)*80px);border-radius:40px;padding:.14em .42em 0}.chat .t{border-bottom-left-radius:8px}.chat .k{border-bottom-right-radius:8px}h1{font-size:74px;line-height:1.08;font-weight:800;font-stretch:88%}h1 small{font-size:36px;font-weight:500;margin-top:20px}</style></head><body>
<div class="chat"><p class="t" style="--w:800;--s:125;--z:1.25">अच्छा</p><p class="k" style="--w:200;--s:75;--z:1">अच्छा</p><p class="k" style="--w:800;--s:75;--z:1.55">अच्छा</p><p class="t" style="--w:400;--s:125;--z:.75">अच्छा</p></div>
<h1>एक प्रेम कहानी, एक ही शब्द में <small lang="en">A love story in one word</small></h1></body></html>`);
await p.waitForTimeout(600); await p.screenshot({ path: new URL('../public/og.png', import.meta.url).pathname }); await b.close();
