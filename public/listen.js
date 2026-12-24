import { STORY, MEANINGS, NAMES } from './story.js';
const $ = (id) => document.getElementById(id), sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const two = ([hi, en], tag = 'span') => [el(tag, { textContent: hi }), el('small', { textContent: en, lang: 'en' })];
const other = { tara: 'kabir', kabir: 'tara' }, clip = (i) => '/clips/' + (i + 1) + '.mp3';

// One audio element for everything: after the first tap a phone lets it play by itself.
const sound = new Audio(); let turn = 0;
function play(i, started = () => {}, letters = false) {
  const my = ++turn; still(); if (letters) act(i, my); $('word').classList.remove('wait'); $('word').classList.add('on'); sound.src = clip(i);
  return new Promise((done) => { const end = () => { if (my === turn) $('word').classList.remove('on'); done(); }; sound.onended = sound.onerror = end; sound.play().then(started, end); });
}

// The word acts what the voice does: loud is heavy and tall, high rises, a long sound grows wide.
let shapes = []; fetch('/shapes.json').then((r) => r.json()).then((s) => { shapes = s; }).catch(() => {}); // without it the letters stay still
const letters = $('word').querySelector('b'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => letters.removeAttribute('style');
function act(i, my) {
  const [loud, high] = shapes[i] ?? []; if (!loud || calm.matches) return; let l = 0, h = high[0], wide = 0;
  const frame = () => {
    if (my !== turn) return; if (sound.ended) return still();
    const k = Math.min(loud.length - 1, Math.floor(sound.currentTime * 40)); l += (loud[k] - l) * .45; h += (high[k] - h) * .35; wide = loud[k] > 25 ? Math.min(99, wide + 1.6) : Math.max(0, wide - 4);
    letters.style.cssText = `font-weight:${Math.round(140 + l * 6.6)};font-stretch:${Math.round(76 + wide * .42)}%;transform:translateY(${((45 - h) * .5).toFixed(1)}px) scale(${(.74 + l * .0028).toFixed(3)},${(.5 + l * .009).toFixed(3)});opacity:${Math.min(1, .45 + l * .0075).toFixed(2)}`;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// The first go on a phone counts; a later one is marked.
const old = (() => { try { return localStorage.getItem('achha'); } catch { return null; } })();
const abc = 'abcdefghijklmnopqrstuvwxyz0123456789', id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => abc[x % 36]).join('');
const beats = []; let saved = 0;
// Each "achha" has a short name for its link, so that the link does not give the meaning away.
const LINKS = 'k7m2 r4tz x9qa p3wd h8vn c5yb j2kf z6rs n4ge t7xc w3hp b9ju f5da y8mk g2nv q6et'.split(' '), sent = STORY[LINKS.indexOf(new URLSearchParams(location.search).get('a'))];
const line = ([hi, en]) => [hi + ' ', el('small', { textContent: en, lang: 'en' })], ASK = line(['यहाँ ‘अच्छा’ का मतलब?', 'What did this one mean?']);
async function save(tries = 1) {
  if (beats.length === saved) return; const n = beats.length, body = JSON.stringify({ id, again: !!old, ours: location.search === '?ours', sent: !!sent, beats });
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
const same = (who, m) => STORY.findIndex((s) => s.who === who && s.one === m); // the same voice with another meaning

function ask(i) {
  const s = scene(i), order = [s.one, ...s.or].map((m) => [Math.random(), m]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); let plays = 0, first = 0, answered = false;
  const hear = () => play(i, () => { if (answered) return; plays++; first ||= performance.now(); $('choices').classList.remove('off'); }); // no choice before it was really heard
  $('choices').classList.add('off'); $('word').onclick = hear;
  return new Promise((done) => {
    const cards = order.map((m) => { const c = card(m); c.onclick = () => plays && !answered && told(m, c); return c; }); $('choices').replaceChildren(...cards); $('ask').replaceChildren(...ASK); $('next').hidden = true;
    // Now the word shows what it said, and the other cards let the same voice say theirs.
    const told = (got, c) => {
      answered = true; beats.push({ n: i + 1, got, plays, ms: Math.round(performance.now() - first) }); const ok = got === s.one;
      cards.forEach((k, n) => { const m = order[n]; k.className = m === s.one ? 'is' : k === c ? 'mine' : ''; k.onclick = () => { cards.forEach((x) => x.classList.toggle('says', x === k)); play(same(s.who, m), undefined, true); }; });
      $('ask').replaceChildren(...line(ok ? ['सही सुना!', 'You heard it right.'] : ['असल में यह था।', 'It was this one.'])); $('word').onclick = () => play(i, undefined, true);
      $('next').hidden = false; $('next').onclick = done; $('next').focus({ preventScroll: true }); $('word').onclick();
    };
    sleep(1300).then(() => { if (!plays && !answered) hear(); });
  });
}

$('beads').append(...STORY.map(() => el('li')));
$('go').onclick = async () => {
  sound.src = '/clips/0.mp3'; sound.play().catch(() => {}); // a moment of silence inside the tap: from here on a phone lets the clips start by themselves
  try { localStorage.setItem('achha', id); } catch {}
  show('play');
  if (sent) { $('count').hidden = $('beads').hidden = true; await ask(STORY.indexOf(sent)); save(4); turn++; sound.pause(); return location.assign('/'); }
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
  const my = ++film; show('play'); $('leave').hidden = false; $('count').hidden = $('ask').parentElement.hidden = true;
  for (let i = 0; i < STORY.length && my === film; i++) { const s = scene(i), c = card(s.one); c.className = 'is new'; c.disabled = true; $('choices').replaceChildren(); $('word').onclick = null; await sleep(1500); if (my !== film) return; await play(i, undefined, true); if (my !== film) return; $('choices').classList.remove('off'); $('choices').replaceChildren(c); await sleep(i === STORY.length - 1 ? 2500 : 1300); }
  if (my === film) $('leave').onclick();
};
$('leave').onclick = () => { film++; turn++; sound.pause(); $('leave').hidden = true; $('count').hidden = $('ask').parentElement.hidden = false; show('end'); };

// Send one "achha" to a friend, who has to guess it.
let voice = 'tara', chosen = -1;
function desk() {
  $('voices').replaceChildren(...Object.keys(NAMES).map((v) => el('button', { className: v, ariaPressed: v === voice, textContent: NAMES[v].join(' '), onclick: () => { voice = v; if (chosen >= 0) pick(STORY[chosen].one); else desk(); } })));
  $('moods').replaceChildren(...Object.keys(MEANINGS).map((m) => { const c = card(m); c.ariaPressed = same(voice, m) === chosen; c.onclick = () => pick(m); return c; }));
  $('send').disabled = chosen < 0;
}
function pick(m) { chosen = same(voice, m); desk(); play(chosen); }
desk();
async function share(text, url) { if (navigator.share) { try { await navigator.share({ text, url }); } catch {} } else open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener'); }
$('send').onclick = () => share('मैंने तुम्हें एक ‘अच्छा’ भेजा है। सुनो और बताओ, मेरा मतलब क्या था?', location.origin + '/?a=' + LINKS[chosen]);
$('story').onclick = () => share('एक प्रेम कहानी, एक ही शब्द में: अच्छा। सुनो और बताओ मतलब क्या था।', location.origin + '/');
if (sent) { document.querySelector('.say h1').replaceChildren(...line(['किसी ने तुम्हें एक ‘अच्छा’ भेजा है', 'Somebody sent you one “achha”'])); document.querySelector('.say p').replaceChildren(...line(['सुनो और बताओ, मतलब क्या था। आवाज़ चालू रखो।', 'Listen and tell what it meant. Sound on.'])); $('go').replaceChildren(...line(['सुनो', 'Listen'])); }
