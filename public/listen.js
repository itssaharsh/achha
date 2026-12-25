import { STORY, SENT, MEANINGS, NAMES } from './story.js';
const $ = (id) => document.getElementById(id), sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const two = ([hi, en], tag = 'span') => [el(tag, { textContent: hi }), el('small', { textContent: en, lang: 'en' })];
const other = { tara: 'kabir', kabir: 'tara' }, clip = (i) => '/clips/' + (i + 1) + '.mp3';

// One audio element for everything: after the first tap a phone lets it play by itself.
const sound = new Audio(); let turn = 0;
// t: the number of a saved clip, or a fresh take { src, shape }. word: the button whose letters act it
function play(t, started = () => {}, word = null) {
  const my = ++turn, { src, shape } = typeof t === 'number' ? { src: clip(t), shape: shapes[t] } : t; still(); if (word) act(shape, word.querySelector('b'), my); $('word').classList.remove('wait'); $('word').classList.add('on'); sound.src = src;
  return new Promise((done) => { const end = () => { if (my === turn) $('word').classList.remove('on'); done(); }; sound.onended = sound.onerror = end; sound.play().then(started, end); });
}

const hush = () => { turn++; sound.pause(); still(); $('word').classList.remove('on'); };

// The word acts what the voice does: loud is heavy and tall, high rises, a long sound grows wide.
let shapes = []; fetch('/shapes.json').then((r) => r.json()).then((s) => { shapes = s; }).catch(() => {}); // without it the letters stay still
const calm = matchMedia('(prefers-reduced-motion: reduce)'), still = () => { for (const b of [$('word'), $('hear')]) b.querySelector('b').removeAttribute('style'); };
function act([loud, high] = [], letters, my) {
  if (!loud || calm.matches) return; let l = 0, h = high[0], wide = 0;
  const frame = () => {
    if (my !== turn) return; if (sound.ended) return still();
    const k = Math.min(loud.length - 1, Math.floor(sound.currentTime * 40)); l += (loud[k] - l) * .45; h += (high[k] - h) * .35; wide = loud[k] > 25 ? Math.min(99, wide + 1.6) : Math.max(0, wide - 4);
    letters.style.cssText = `font-weight:${Math.round(140 + l * 6.6)};font-stretch:${Math.round(76 + wide * .42)}%;transform:translateY(${((45 - h) * .5).toFixed(1)}px) scale(${(.74 + l * .0028).toFixed(3)},${(.5 + l * .009).toFixed(3)});opacity:${Math.min(1, .45 + l * .0075).toFixed(2)}`;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

const abc = 'abcdefghijklmnopqrstuvwxyz0123456789', id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => abc[x % 36]).join('');
const beats = [];
// Each "achha" has a short name for its link, so that the link does not give the meaning away. After a dash stands the name of a fresh take.
const LINKS = 'k7m2 r4tz x9qa p3wd h8vn c5yb j2kf z6rs n4ge t7xc w3hp b9ju f5da y8mk g2nv q6et'.split(' '), asked = new URLSearchParams(location.search), [code, freshName] = (asked.get('a') ?? '').split('-'), sent = STORY[LINKS.indexOf(code)];
const take = ({ wav, shape }) => ({ src: URL.createObjectURL(new Blob([Uint8Array.from(atob(wav), (c) => c.charCodeAt(0))], { type: 'audio/wav' })), shape });
const gift = sent && freshName ? fetch('/api/act?a=' + encodeURIComponent(freshName)).then((r) => (r.ok ? r.json() : Promise.reject())).then(take).catch(() => null) : null; // if it is gone, the clip of the story says the same
// Only a first hearing counts: the first go on a phone, and each "achha" somebody sent.
const mark = (k) => { try { const had = localStorage.getItem(k); localStorage.setItem(k, id); return had; } catch { return null; } };
let known = asked.has('ours');
const line = ([hi, en]) => [hi + ' ', el('small', { textContent: en, lang: 'en' })], ASK = line(['यहाँ ‘अच्छा’ का मतलब?', 'What did this one mean?']);
// Once for a finished play. If it fails, the game goes on and only the chart misses it.
const save = async () => { if (known) return; known = true; const send = () => fetch('/api/answer', { method: 'POST', body: JSON.stringify({ id, sent: !!sent, beats }), headers: { 'content-type': 'application/json' }, keepalive: true }); await send().catch(() => sleep(3000).then(send)).catch(() => {}); };

const show = (name) => { for (const p of ['start', 'play', 'end']) $(p).hidden = p !== name; if (name !== 'play') document.body.className = ''; scrollTo(0, 0); };
function scene(i) {
  const s = (sent && SENT[i + 1]) || STORY[i]; document.body.className = s.who; $('count').textContent = i + 1 + ' / ' + STORY.length; [...$('beads').children].forEach((b, k) => b.classList.toggle('on', k <= i));
  $('where').replaceChildren(s.where[0] + ' ', Object.assign(el('small', { textContent: s.where[1], lang: 'en' })));
  $('line').replaceChildren(el('i', { textContent: NAMES[other[s.who]].join(' ') }), ...two(s.line)); $('word').querySelector('.who').textContent = NAMES[s.who].join(' ');
  for (const x of [$('line'), $('where')]) { x.classList.remove('new'); void x.offsetWidth; x.classList.add('new'); }
  $('word').classList.add('wait'); new Audio().src = clip(Math.min(i + 1, STORY.length - 1)); // the next one is fetched ahead
  return s;
}
const card = (m) => el('button', {}, ...two(MEANINGS[m]));
const same = (who, m) => STORY.findIndex((s) => s.who === who && s.one === m); // the same voice with another meaning

function ask(i, t = i) {
  const s = scene(i), order = [s.one, ...s.or].map((m) => [Math.random(), m]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); let plays = 0, first = 0, answered = false;
  const hear = () => play(t, () => { if (answered) return; plays++; first ||= performance.now(); $('choices').classList.remove('off'); }); // no choice before it was really heard
  $('choices').classList.add('off'); $('word').onclick = hear;
  return new Promise((done) => {
    const cards = order.map((m) => { const c = card(m); c.onclick = () => plays && !answered && told(m, c); return c; }); $('choices').replaceChildren(...cards); $('ask').replaceChildren(...ASK); $('next').hidden = true;
    // Now the word shows what it said, and the other cards let the same voice say theirs.
    const told = (got, c) => {
      answered = true; beats.push({ n: i + 1, got, plays, ms: Math.round(performance.now() - first) }); const ok = got === s.one;
      cards.forEach((k, n) => { const m = order[n]; k.className = m === s.one ? 'is' : k === c ? 'mine' : ''; k.onclick = () => { cards.forEach((x) => x.classList.toggle('says', x === k)); play(m === s.one ? t : same(s.who, m), undefined, $('word')); }; });
      $('ask').replaceChildren(...line(ok ? ['सही सुना!', 'You heard it right.'] : ['असल में यह था।', 'It was this one.'])); $('word').onclick = () => play(t, undefined, $('word'));
      $('next').hidden = false; $('next').onclick = () => { hush(); done(); }; $('next').focus({ preventScroll: true }); $('word').onclick();
    };
    sleep(1300).then(() => { if (!plays && !answered) hear(); });
  });
}

$('beads').append(...STORY.map(() => el('li')));
$('go').onclick = async () => {
  sound.src = '/clips/0.mp3'; sound.play().catch(() => {}); // a moment of silence inside the tap: from here on a phone lets the clips start by themselves
  if (mark(sent ? 'achha ' + asked.get('a') : 'achha')) known = true;
  if (sent) {
    const i = STORY.indexOf(sent), t = await Promise.race([gift, sleep(4000)]) ?? i; if (t === i) { try { if (localStorage.getItem('achha')) known = true; } catch {} } // this clip was in the story
    show('play'); $('count').hidden = $('beads').hidden = true; await ask(i, t); await Promise.race([save(), sleep(1500)]); return location.assign('/');
  }
  show('play'); for (let i = 0; i < STORY.length; i++) await ask(i);
  end(save());
};

const PLAY = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2 0l15 9L2 18z"/></svg>';
function end(saved) {
  const right = beats.filter((b) => STORY[b.n - 1].one === b.got).length;
  $('score').replaceChildren(el('b', {}, String(right), el('span', { textContent: ' / ' + STORY.length })), 'इतने ‘अच्छा’ तुमने वैसे ही सुने, जैसे कहे गए।', el('small', { textContent: 'You heard this many the way they were meant.', lang: 'en' }));
  $('list').replaceChildren(...STORY.map((s, i) => { const b = beats[i], ok = b.got === s.one, text = el('span', {}, s.line[0], el('small', { textContent: s.line[1], lang: 'en' }), el('em', { textContent: 'अच्छा = ' + MEANINGS[s.one][0] }), el('small', { textContent: MEANINGS[s.one][1], lang: 'en' }));
    if (!ok) text.append(el('span', { className: 'no', textContent: 'तुमने सुना: ' + MEANINGS[b.got][0] }));
    const row = el('button', { className: s.who, onclick: () => play(i) }); row.innerHTML = PLAY; row.append(text); return el('li', {}, row); }));
  show('end'); Promise.race([saved, sleep(2500)]).then(() => fetch('/api/heard')).then((r) => r.json()).then(crowd).catch(() => {});
}

// What people heard: each bar is everybody who heard this voice say it, the coloured part is those who heard it as it was meant.
function crowd({ people, said }) {
  if (!people) return; const part = (n, of, className, m) => el('i', { className, style: 'flex-grow:' + n, textContent: n / of > .08 ? n : '', title: MEANINGS[m].join(' / ') + ': ' + n });
  $('many').replaceChildren(...line([people + ' लोगों के जवाब। रंगीन हिस्सा: जैसा कहा गया, वैसा ही सुना।', 'Answers from ' + people + (people === 1 ? ' person' : ' people') + '. The coloured part heard it the way it was meant.']));
  $('bars').replaceChildren(...Object.keys(MEANINGS).map((m) => el('section', {}, el('h3', {}, ...line(MEANINGS[m])), ...Object.keys(NAMES).map((who) => {
    const heard = said[who][m], of = Object.values(heard).reduce((a, b) => a + b, 0), rest = Object.entries(heard).filter(([k]) => k !== m).sort((a, b) => b[1] - a[1]);
    const row = el('button', { className: who, onclick: () => play(same(who, m)) }, el('span', { className: 'name' }, ...line(NAMES[who])), el('span', { className: 'bar' }, ...(of ? [[m, heard[m] ?? 0], ...rest].filter(([, n]) => n).map(([k, n]) => part(n, of, k === m ? 'yes' : '', k)) : [])));
    row.append(el('span', { className: 'rest' }, ...(!of ? line(['अभी किसी ने नहीं सुना', 'Nobody yet']) : rest.length ? rest.flatMap(([k, n]) => [el('span', {}, n + ' ' + MEANINGS[k][0] + ' ', el('small', { textContent: MEANINGS[k][1], lang: 'en' }))]) : [])));
    return row; }))));
  $('crowd').hidden = false;
}

let film = 0;
$('film').onclick = async () => {
  const my = ++film; show('play'); $('leave').hidden = false; $('count').hidden = $('ask').parentElement.hidden = true;
  for (let i = 0; i < STORY.length && my === film; i++) { const s = scene(i), c = card(s.one); c.className = 'is new'; c.disabled = true; $('choices').replaceChildren(); $('word').onclick = null; await sleep(1500); if (my !== film) return; await play(i, undefined, $('word')); if (my !== film) return; $('choices').classList.remove('off'); $('choices').replaceChildren(c); await sleep(i === STORY.length - 1 ? 2500 : 1300); }
  if (my === film) $('leave').onclick();
};
$('leave').onclick = () => { film++; hush(); $('leave').hidden = true; $('count').hidden = $('ask').parentElement.hidden = false; show('end'); };

// The player directs: the voice acts a fresh "achha" for the chosen meaning, and a friend has to guess it.
const HOW = { start: ['चुनो, कैसे कहना है।', 'Choose how it should be said.'], tara: ['तारा तैयार हो रही है…', 'Tara is getting ready…'], kabir: ['कबीर तैयार हो रहा है…', 'Kabir is getting ready…'], fresh: ['अभी-अभी बना, सिर्फ़ तुम्हारे लिए।', 'Made just now, only for you.'],
  you: ['आज के पाँच नए हो गए। यह कहानी से है।', 'That was your five fresh ones for today. This one is from the story.'], saved: ['नया अभी नहीं बन पाया। यह कहानी से है।', 'No fresh one right now. This one is from the story.'] };
let voice = 'tara', chosen = -1, own = null, busy = false; const visitor = (() => { try { return localStorage.getItem('achha who') ?? (localStorage.setItem('achha who', id), id); } catch { return id; } })();
function desk(how) {
  $('voices').replaceChildren(...Object.keys(NAMES).map((v) => el('button', { className: v, ariaPressed: v === voice, textContent: NAMES[v].join(' '), onclick: () => { if (busy || v === voice) return; voice = v; chosen = -1; desk('start'); } })));
  $('moods').replaceChildren(...Object.keys(MEANINGS).map((m) => { const c = card(m); c.ariaPressed = same(voice, m) === chosen; c.disabled = busy; c.onclick = () => pick(m); return c; }));
  $('stage').className = voice + (busy ? ' wait' : ''); $('how').replaceChildren(...line(HOW[how])); $('send').disabled = $('hear').disabled = busy || chosen < 0;
}
async function pick(m) {
  busy = true; chosen = same(voice, m); own = null; desk(voice); $('stage').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); let how = 'fresh';
  try {
    const r = await fetch('/api/act', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: visitor, who: voice, one: m }), signal: AbortSignal.timeout(5000) }), b = await r.json(); // slower than this: the clip of the story steps in
    if (r.ok) own = { a: b.a, ...take(b) }; else how = b.why === 'you' ? 'you' : 'saved';
  } catch { how = 'saved'; }
  busy = false; desk(how); $('hear').onclick();
}
$('hear').onclick = () => play(own ?? chosen, undefined, $('hear'));
desk('start');
async function share(text, url) { if (navigator.share) { try { await navigator.share({ text, url }); } catch {} } else open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener'); }
$('send').onclick = () => {
  const a = LINKS[chosen] + (own ? '-' + own.a : ''); if (own) fetch('/api/act', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ keep: own.a }), keepalive: true }).catch(() => {});
  mark('achha ' + a); share('मैंने तुम्हें एक ‘अच्छा’ भेजा है। सुनो और बताओ, मेरा मतलब क्या था?', location.origin + '/?a=' + a);
};
$('story').onclick = () => share('एक प्रेम कहानी, एक ही शब्द में: अच्छा। सुनो और बताओ मतलब क्या था।', location.origin + '/');
if (sent) { document.querySelector('.say h1').replaceChildren(...line(['किसी ने तुम्हें एक ‘अच्छा’ भेजा है', 'Somebody sent you one “achha”'])); document.querySelector('.say p').replaceChildren(...line(['सुनो और बताओ, मतलब क्या था। आवाज़ चालू रखो।', 'Listen and tell what it meant. Sound on.'])); $('go').replaceChildren(...line(['सुनो', 'Listen'])); }
