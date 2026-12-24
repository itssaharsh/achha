// How a fresh "achha" is asked for: only recipes from scripts/recipes.json that kept the word whole and the feeling clear in the 696 takes. from, to: seconds a good take lasts.
export const MOODS = {
  happy: { from: 0.7, to: 4, say: [['<happy>अच्छा?! अच्छाआ!'], ['<happy>अच्छा अच्छा अच्छा!']] },
  bored: { from: 0.4, to: 2.4, say: [['[SIGH] अच्छा...', { pace: 0.8, pitch: -0.3 }], ['[SIGH] [SIGH] अच्छा।', { pitch: -0.2 }], ['[SIGH] अच्छा।']] },
  doubt: { from: 0.6, to: 1.8, say: [['<confused>अच्छा?', { pace: 0.55 }], ['<confused>अच्छा?', { pace: 0.5, pitch: 0.15 }], ['<confused>अच्छा?', { pace: 0.5 }]] },
  angry: { from: 0.4, to: 1.8, say: [['<angry>अच्छा!'], ['<angry>अच्छा!', { pace: 1.2 }], ['<angry>अच्छा!!', { pitch: 0.1 }]] },
  hurt: { from: 1.2, to: 5, say: [['<sad>[SIGH] अच्छा...', { pace: 0.6, pitch: -0.1 }], ['<sad>[CRY] अच्छा...'], ['<sad>[CRY] [CRY] अच्छा...']] },
  secret: { from: 0.5, to: 2.6, say: [['<whisper>अच्छा...'], ['<whisper>अच्छा।', { pace: 0.85 }], ['<whisper>अच्छा, अच्छा...']] },
  gotit: { from: 1, to: 5.7, say: [['<happy>अच्छा!', { pace: 0.5 }], ['<happy>अच्छा!', { pace: 0.55, pitch: 0.15 }]] },
  laugh: { from: 1.8, to: 6.4, say: [['<happy>[LAUGH] अच्छा... [LAUGH]'], ['<happy>[LAUGH] अच्छा अच्छा! [LAUGH]'], ['[LAUGH] अच्छा! [LAUGH]']] },
};
