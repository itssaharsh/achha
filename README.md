# अच्छा (Achha)

A love story told in one word. Tara and Kabir are neighbours. Whatever one of them says, the other answers "अच्छा" (achha), and only the voice tells you what it means: I don't believe you, I'm so happy, shh, that hurts.

**Play:** https://achha.vercel.app (sound on, two minutes, no microphone, nothing to install)

You hear the word sixteen times, choose what each one meant, and then the whole story plays in one go. Every line has its English beside it.

Then you direct: choose Tara or Kabir and a meaning, and the voice acts a fresh "achha" for you in about a second. Send it to a friend, who hears only the word and has to guess. Every first guess is counted, and the page shows what people heard in each voice and each meaning.

## How the voices are made

Every "achha" is made by Sarvam's latest TTS model, by two voices. For each of eight meanings there are sixteen or more recipes (`scripts/recipes.json`): a mood tag, a laugh, sigh or sob, spelling, speed and pitch, and often a sentence before the word that puts the voice into the feeling and is cut off afterwards.

1. `scripts/takes.mjs` makes the takes.
2. `scripts/measure.py` cuts them down to the word and measures length, pitch, melody and loudness.
3. `scripts/words.mjs` sends them through Sarvam's speech to text: is the word still there?
4. `scripts/clips.py` turns the picked takes into the clips of the page.

So far: 696 takes, 16 of them in the story.

The fresh ones are made by `api/act.js` with the recipes that worked best in those takes (`lib/moods.js`). `lib/take.js` cuts them, checks their length and draws the outline that moves the letters. If the voice takes longer than five seconds, the clip from the story plays. Each visitor gets five a day, and there is a daily limit for all.

## Do people hear it?

That is tested before the game is built. The rule was written down before the first listener: [RULE.md](RULE.md). The answers of the listeners are stored without a name, and the result will stand here.

## Run it

```
npm install
npm run dev     # http://localhost:3000, with your .env the live voice works too
npm test
```

To make your own takes, put `SARVAM_API_KEY`, `TTS_MODEL`, `VOICE_A` and `VOICE_D` into `.env`.

An AI coding agent wrote most of the code. The font is Anek Devanagari (SIL Open Font License).
