# अच्छा (Achha)

A love story told in one word. Tara and Kabir are neighbours. Whatever one of them says, the other answers "अच्छा" (achha), and only the voice tells you what it means: I don't believe you, I'm so happy, shh, that hurts.

**Play:** https://achha.vercel.app (sound on, two minutes, no microphone, nothing to install)

You hear the word sixteen times, choose what each one meant, and then the whole story plays in one go. Every line has its English beside it.

Then you direct: choose Tara or Kabir and a meaning, and the voice acts a fresh "achha" for you in about a second. Send it to a friend, who hears only the word and has to guess. The page shows what people heard in each voice and each meaning, counted from first guesses. Three scenes whose written line already tells the answer are left out of that count; a friend who is sent one of them gets another line, and that guess counts.

## How the voices are made

Every "achha" is made by Sarvam's latest TTS model, by two voices. For each of eight meanings there are sixteen or more recipes (`scripts/recipes.json`): a mood tag, a laugh, sigh or sob, spelling, speed and pitch, and often a sentence before the word that puts the voice into the feeling and is cut off afterwards.

1. `scripts/takes.mjs` makes the takes.
2. `scripts/measure.py` cuts them down to the word and measures length, pitch, melody and loudness.
3. `scripts/words.mjs` sends them through Sarvam's speech to text: is the word still there?
4. `scripts/clips.py` turns the picked takes into the clips of the page.

So far: 696 takes, 16 of them in the story.

The fresh ones are made by `api/act.js` with the recipes that worked best in those takes (`lib/moods.js`). `lib/take.js` cuts them, checks their length and draws the outline that moves the letters. If the voice takes longer than five seconds, the clip from the story plays. Each visitor gets five a day, and there is a daily limit for all.

## Do people hear it?

That is tested before the game is built. The rule was written down before the first listener: [RULE.md](RULE.md). The answers of the listeners are stored without a name, and the result will stand here. A friend's guess on an "achha" that was sent counts only in the chart, not in this test.

## Set it up

You need Node.js 22. The story runs without any key:

```
git clone https://github.com/itssaharsh/achha && cd achha
npm install
npm run dev     # http://localhost:3000
```

For the live voice, copy `.env.example` to `.env` and fill it in: `SARVAM_API_KEY` from Sarvam's dashboard, the id of the TTS model, and the ids of a woman's voice (`VOICE_A`, Tara) and a man's voice (`VOICE_D`, Kabir). They stay on the server. At home the answers and the sent takes are kept in `takes/store`.

To put it online on Vercel (the free plan is enough):

1. `npx vercel link`, then `npx vercel blob create-store achha --access private` and connect the store to the project.
2. Add the four values of `.env` with `npx vercel env add NAME --environment production --sensitive`.
3. `npx vercel deploy --prod`.

The free store takes 2,000 uploads and lists a month. Each finished play writes once, and the server stops by itself at 1,800. If the store is full or does not answer, the story, the live voice and the friend's link go on, and only the chart stands still.

## Tests

```
npm test                                              # rules, counting, limits, cutting
node test/off.mjs                                     # plays everything with the store switched off
node test/look.mjs http://localhost:3000 <folder>     # the story on a phone screen, from the first tap to the end
node test/desk.mjs http://localhost:3000 <folder>     # the live voice and the friend's link; makes five takes
```

They use the installed Chrome. With `ENGINE=webkit` they use Safari's engine (`npx playwright-core install --with-deps webkit`). `look.mjs` also checks that one tap starts the sound and that two never sound at once.

An AI coding agent wrote most of the code. The font is Anek Devanagari (SIL Open Font License).
