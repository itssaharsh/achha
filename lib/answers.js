// Is this a real set of answers? Only known fields leave this function, so nothing else can be stored.
import { STORY } from '../public/story.js';
export function clean(b) {
  if (typeof b !== 'object' || !b || !/^[a-z0-9]{16}$/.test(b.id ?? '') || !Array.isArray(b.beats) || b.beats.length < 1 || b.beats.length > STORY.length) return null;
  const whole = (x, max) => (Number.isInteger(x) && x >= 0 && x <= max ? x : null), seen = new Set(), beats = [];
  for (const a of b.beats) {
    const n = whole(a?.n, STORY.length), s = STORY[n - 1]; if (!s || seen.has(n) || ![s.one, ...s.or].includes(a.got)) return null;
    seen.add(n); beats.push({ n, got: a.got, plays: whole(a.plays, 99), ms: whole(a.ms, 3600000) });
  }
  return { id: b.id, round: 1, again: b.again === true, ours: b.ours === true, sent: b.sent === true, beats };
}
