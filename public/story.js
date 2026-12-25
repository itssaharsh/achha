// The story: sixteen times one word. who: who says "achha". line: what the other one says just before. one: what it means; or: two other meanings.
// In scenes 2, 9 and 13 the line already tells it, so their answers stay out of the chart; in all the others it leads somewhere else, so that nobody can win by reading.
export const MEANINGS = {
  happy: ['मज़ा आ गया!', 'I’m so happy!'], bored: ['हाँ, सुन लिया। अब बस।', 'Heard it. Enough now.'], doubt: ['सच में? यक़ीन नहीं होता।', 'Really? I don’t believe it.'], angry: ['बहुत ग़ुस्सा आ रहा है!', 'I’m angry!'],
  hurt: ['दिल दुख गया।', 'That hurts.'], secret: ['धीरे! कोई सुन लेगा।', 'Shh! Someone will hear.'], gotit: ['ओह! अब समझ आया।', 'Oh! Now I get it.'], laugh: ['हँसी रुक ही नहीं रही।', 'I can’t stop laughing.'],
};
export const NAMES = { tara: ['तारा', 'Tara'], kabir: ['कबीर', 'Kabir'] };
const b = (who, where, line, one, ...or) => ({ who, where: where.split(' | '), line: line.split(' | '), one, or });
export const STORY = [
  b('tara', 'पहला दिन | Day one', 'मैं कबीर। आपका नया पड़ोसी। | I’m Kabir. Your new neighbour.', 'doubt', 'laugh', 'bored'),
  b('kabir', 'उसी शाम, सीढ़ियों पर | That evening, on the stairs', 'वो कुत्ता मेरा नहीं है। | That dog isn’t mine.', 'gotit', 'laugh', 'angry'),
  b('tara', 'अगली सुबह | Next morning', 'मेरे पास तीन अलार्म घड़ियाँ हैं। | I own three alarm clocks.', 'gotit', 'laugh', 'bored'),
  b('kabir', 'शनिवार | Saturday', 'फ़िल्म चलोगे? चार घंटे की है। | Come to a film? It’s four hours long.', 'happy', 'bored', 'hurt'),
  b('tara', 'सिनेमा में | At the cinema', 'ये पॉपकॉर्न चार सौ रुपये का है। | This popcorn cost four hundred rupees.', 'secret', 'laugh', 'bored'),
  b('kabir', 'फ़िल्म के बाद | After the film', 'तुम पूरी फ़िल्म में बोलते रहे। | You talked through the whole film.', 'laugh', 'hurt', 'angry'),
  b('tara', 'एक महीने बाद | A month later', 'मैंने तुम्हारा पुराना सोफ़ा बेच दिया। | I sold your old sofa.', 'happy', 'hurt', 'bored'),
  b('kabir', 'एक रविवार | A Sunday', 'चाय बन गई है। | Tea is ready.', 'doubt', 'laugh', 'bored'),
  b('kabir', 'दिन में, फ़ोन पर | Daytime, on the phone', 'धीरे बोलो, माँ बगल में बैठी हैं। | Speak softly, Mum is sitting right here.', 'secret', 'angry', 'laugh'),
  b('tara', 'उसी शाम | That evening', 'आज दफ़्तर में प्रिंटर पर बंदर बैठ गया! | A monkey sat on the office printer today!', 'bored', 'laugh', 'angry'),
  b('kabir', 'सुबह की चाय | Morning tea', 'कल रात तुम मेरे सपने में आए थे। | You were in my dream last night.', 'bored', 'happy', 'laugh'),
  b('tara', 'गुरुवार | Thursday', 'अरे, कल तुम्हारा जन्मदिन था? | Oh, was it your birthday yesterday?', 'angry', 'hurt', 'laugh'),
  b('kabir', 'उसी रात | That night', 'मैंने तुम्हारा फ़ोन पानी में फेंक दिया। | I threw your phone in the water.', 'angry', 'laugh', 'hurt'),
  b('kabir', 'सर्दी आ गई | Winter', 'मुझे वो नौकरी मिल गई! | I got that job!', 'hurt', 'happy', 'angry'),
  b('tara', 'स्टेशन पर | At the station', 'ट्रेन में खाना भी मिलेगा। | You’ll even get food on the train.', 'hurt', 'happy', 'laugh'),
  b('tara', 'नया शहर, छह महीने बाद | A new city, six months later', 'बगल वाला घर मैंने ले लिया है। | I’ve taken the flat next door.', 'laugh', 'angry', 'doubt'),
];
// A friend who is sent one of those three hears it after a line that does not tell it, so that guess counts.
export const SENT = {
  2: b('kabir', 'उसी शाम, सीढ़ियों पर | That evening, on the stairs', 'मेरी बिल्ली को आप पसंद नहीं आए। | My cat doesn’t like you.', 'gotit', 'laugh', 'hurt'),
  9: b('kabir', 'दिन में, फ़ोन पर | Daytime, on the phone', 'शाम को जल्दी आ जाना। | Come home early this evening.', 'secret', 'angry', 'bored'),
  13: b('kabir', 'उसी रात | That night', 'मैंने तुम्हारी पुरानी कविताएँ पढ़ लीं। | I read your old poems.', 'angry', 'laugh', 'hurt'),
};
