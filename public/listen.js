import { STORY, MEANINGS, NAMES } from './story.js';
const $ = (id) => document.getElementById(id), sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const two = ([hi, en], tag = 'span') => [el(tag, { textContent: hi }), el('small', { textContent: en, lang: 'en' })];
const other = { tara: 'kabir', kabir: 'tara' }, clip = (i) => '/clips/' + (i + 1) + '.mp3';

// One audio element for everything: after the first tap a phone lets it play by itself.
const sound = new Audio(); let turn = 0;
function play(i, started = () => {}) {
  const my = ++turn; $('word').classList.remove('wait'); $('word').classList.add('on'); sound.src = clip(i);
  return new Promise((done) => { const end = () => { if (my === turn) $('word').classList.remove('on'); done(); }; sound.onended = sound.onerror = end; sound.play().then(started, end); });
}

// The first go on a phone counts; a later one is marked.
const old = (() => { try { return localStorage.getItem('achha'); } catch { return null; } })();
const letters = 'abcdefghijklmnopqrstuvwxyz0123456789', id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => letters[x % 36]).join('');
const beats = []; let saved = 0;
async function save(tries = 1) {
  if (beats.length === saved) return; const n = beats.length, body = JSON.stringify({ id, again: !!old, ours: location.search === '?ours', beats });
  for (let k = 0; k < tries; k++) { try { const r = await fetch('/api/answer', { method: 'POST', body, headers: { 'content-type': 'application/json' }, keepalive: true }); if (r.ok) { saved = Math.max(saved, n); return; } } catch {} await sleep(1500 * (k + 1)); }
}
addEventListener('pagehide', () => { if (beats.length > saved) save(); });

const show = (name) => { for (const p of ['start', 'play', 'end']) $(p).hidden = p !== name; if (name !== 'play') document.body.className = ''; scrollTo(0, 0); };
function scene(i) {
  const s = STORY[i]; document.body.className = s.who; $('count').textContent = i + 1 + ' / ' + STORY.length; [...$('beads').children].forEach((b, k) => b.classList.toggle('on', k <= i));
  $('where').replaceChildren(s.where[0] + ' ', Object.assign(el('small', { textContent: s.where[1], lang: 'en' })));
  $('line').replaceChildren(el('i', { textContent: NAMES[other[s.who]].join(' ') }), ...two(s.line)); $('word').querySelector('.who').textContent = NAMES[s.who].join(' ');
  for (const x of [$('line'), $('where')]) { x.classList.remove('new'); void x.offsetWidth; x.classList.add('new'); }
  $('word').classList.add('wait'); new Audio().src = clip(Math.min(i + 1, STORY.length - 1)); // the next one is fetched ahead
  return s;
}
const card = (m) => el('button', {}, ...two(MEANINGS[m]));

function ask(i) {
  const s = scene(i), order = [s.one, ...s.or].map((m) => [Math.random(), m]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); let plays = 0, first = 0;
  const hear = () => play(i, () => { if (beats.length > i) return; plays++; first ||= performance.now(); $('choices').classList.remove('off'); }); // no choice before it was really heard
  $('choices').classList.add('off'); $('word').onclick = hear;
  return new Promise((done) => {
    $('choices').replaceChildren(...order.map((m) => { const c = card(m); c.onclick = () => { if (!plays || beats.length > i) return; beats.push({ n: i + 1, got: m, plays, ms: Math.round(performance.now() - first) }); $('choices').classList.add('off'); c.classList.add('mine'); setTimeout(done, 450); }; return c; }));
    sleep(1300).then(() => { if (!plays && beats.length === i) hear(); });
  });
}

$('beads').append(...STORY.map(() => el('li')));
$('go').onclick = async () => {
  sound.src = '/clips/0.mp3'; sound.play().catch(() => {}); // a moment of silence inside the tap: from here on a phone lets the clips start by themselves
  try { localStorage.setItem('achha', id); } catch {}
  show('play');
  for (let i = 0; i < STORY.length; i++) { await ask(i); if (i % 5 === 4) save(); }
  turn++; sound.pause(); save(4); end();
};

const PLAY = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2 0l15 9L2 18z"/></svg>';
function end() {
  const right = beats.filter((b) => STORY[b.n - 1].one === b.got).length;
  $('score').replaceChildren(el('b', {}, String(right), el('span', { textContent: ' / ' + STORY.length })), 'इतने ‘अच्छा’ तुमने वैसे ही सुने, जैसे कहे गए।', el('small', { textContent: 'You heard this many the way they were meant.', lang: 'en' }));
  $('list').replaceChildren(...STORY.map((s, i) => { const b = beats[i], ok = b.got === s.one, text = el('span', {}, s.line[0], el('small', { textContent: s.line[1], lang: 'en' }), el('em', { textContent: 'अच्छा = ' + MEANINGS[s.one][0] }), el('small', { textContent: MEANINGS[s.one][1], lang: 'en' }));
    if (!ok) text.append(el('span', { className: 'no', textContent: 'तुमने सुना: ' + MEANINGS[b.got][0] }));
    const row = el('button', { className: s.who, onclick: () => play(i) }); row.innerHTML = PLAY; row.append(text); return el('li', {}, row); }));
  show('end');
}

let film = 0;
$('film').onclick = async () => {
  const my = ++film; show('play'); $('leave').hidden = false; $('count').hidden = $('ask').hidden = true;
  for (let i = 0; i < STORY.length && my === film; i++) { const s = scene(i), c = card(s.one); c.className = 'is new'; c.disabled = true; $('choices').replaceChildren(); $('word').onclick = null; await sleep(1500); if (my !== film) return; await play(i); if (my !== film) return; $('choices').classList.remove('off'); $('choices').replaceChildren(c); await sleep(i === STORY.length - 1 ? 2500 : 1300); }
  if (my === film) $('leave').onclick();
};
$('leave').onclick = () => { film++; turn++; sound.pause(); $('leave').hidden = true; $('count').hidden = $('ask').hidden = false; show('end'); };
$('send').onclick = async () => {
  const url = location.origin + '/', text = 'एक प्रेम कहानी, एक ही शब्द में: अच्छा। सुनो और बताओ मतलब क्या था।';
  if (navigator.share) { try { await navigator.share({ text, url }); } catch {} } else open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener');
};
