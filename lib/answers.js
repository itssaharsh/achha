// Is this a real set of answers? Only known fields leave this function, so nothing else can be stored.
import { STORY, MEANINGS, NAMES, SENT } from '../public/story.js';
const ALL = Object.keys(MEANINGS), whole = (x, max) => (Number.isInteger(x) && x >= 0 && x <= max ? x : null);
export function clean(b) {
  if (typeof b !== 'object' || !b || !/^[a-z0-9]{16}$/.test(b.id ?? '') || !Array.isArray(b.beats) || b.beats.length < 1 || b.beats.length > STORY.length) return null;
  const seen = new Set(), beats = [];
  for (const a of b.beats) {
    const n = whole(a?.n, STORY.length), s = (b.sent === true && SENT[n]) || STORY[n - 1]; if (!s || seen.has(n) || ![s.one, ...s.or].includes(a.got)) return null;
    seen.add(n); beats.push({ n, got: a.got, plays: whole(a.plays, 99), ms: whole(a.ms, 3600000) });
  }
  return { id: b.id, again: b.again === true, ours: b.ours === true, sent: b.sent === true, beats };
}
// The answers also stand in the file's name, three letters each (who, meant, heard), so one look at the list of names counts them all.
// The chart shows what people hear in the voice: scenes in which the line tells the answer are left out. A friend gets another line there.
export const forChart = ({ sent, beats }) => (sent ? beats : beats.filter(({ n }) => !SENT[n]));
export const name = (b) => b.id + '.' + b.beats.map(({ n, got }) => STORY[n - 1].who[0] + ALL.indexOf(STORY[n - 1].one) + ALL.indexOf(got)).join('') + '.json';
export function tally(names) {
  const best = new Map(), said = Object.fromEntries(Object.keys(NAMES).map((who) => [who, Object.fromEntries(ALL.map((m) => [m, {}]))]));
  for (const x of names) { const [, id, code] = /^([a-z0-9]{16})\.((?:[tk][0-7][0-7])+)\.json$/.exec(x) ?? []; if (id && code.length > (best.get(id) ?? '').length) best.set(id, code); } // somebody who stopped and went on has two files: the longer one counts
  for (const code of best.values()) for (const [, w, one, got] of code.matchAll(/(.)(.)(.)/g)) { const heard = said[w === 't' ? 'tara' : 'kabir'][ALL[one]]; heard[ALL[got]] = (heard[ALL[got]] ?? 0) + 1; }
  return { people: best.size, said };
}
