# The ear test

Written before the first listener. It decides if this game is built.

**Question.** Do people hear what one word, "अच्छा", means, when only the voice tells it?

**Listeners** hear 16 takes, two of each of 8 meanings, one by each of the two voices. For every take they read what the other person just said and choose one of three meanings, placed in a random order. They can hear a take again as often as they like. Nobody is told what was right before the end.

**A meaning passes** if one single take of it was understood by at least 80 percent of the people who heard that take, and at least five people heard it. It must also be clearly above what the text alone gives away (below). The two takes are counted apart, because the game will use one take for each meaning. Two are tested, so that one weak take does not kill a good meaning.

**The text alone.** Twelve fresh readers, language models that had not seen the story before, got the same scenes and choices without the voice (`scripts/text-only.json`). Every scene in which more than half of them chose the right meaning was rewritten and given to twelve new readers, until none was left. So a right answer has to come from the voice. A take is clearly above its text-only number if somebody who only reads would get so many right in fewer than 5 of 100 tries; the text-only number is taken as at least one in three, because that is what blind guessing gives. For example, 4 of 5 is enough where few readers found the answer, but not where half of them did.

**Reported** is every take with both numbers, right with the voice and right from the text alone, not only the better take.

**The game is built** if at least 6 of the 8 meanings pass.

**One more round** is allowed for a meaning near the line, with new takes and with people who have not heard the first round.

**Counted** is the first go on each phone, take by take, also if somebody stops early. A second go on the same phone does not count, nor do our own trials.

**Changed twice,** both times on 25 December 2026, before anybody had answered. Before 5 AM Indian time: the first wording counted a listener as right if either of the two takes was right. Somebody who only guesses among three choices reaches that in 5 of 9 cases, so it was too easy. After 5 AM: the text-only number was added and six scenes were rewritten, because in four of them readers found the right meaning without hearing anything. A pass there would have said little about the voice.

**What is stored:** the choice for each take, how often it was played and how long it took. No name, no number, no address of the phone.
