// Sample outputs for the demo and the tests. Not made by an AI call.
export const STORY = {
  title: 'जिस शहर में झूठ उड़ जाता है', hook: 'इस शहर में झूठ बोला, तो उड़ गए!',
  lines: [
    { who: 'Narrator', text: 'इस शहर में झूठ बोला, तो उड़ गए!', emotion: 'shock', pitch: 'high', speed: 'fast', pauseMs: 350 },
    { who: 'माँ', text: 'गोलू, लड्डू किसने खाए?', emotion: 'suspicious', pitch: 'low', speed: 'slow', pauseMs: 300 },
    { who: 'गोलू', text: 'मैंने तो देखे भी नहीं!', emotion: 'nervous', pitch: 'high', speed: 'fast', pauseMs: 150 },
    { who: 'Narrator', text: 'और गोलू के पैर ज़मीन से ऊपर उठने लगे। पहले पंखा, फिर छत, फिर बादल!', emotion: 'excited', pitch: 'normal', speed: 'fast', pauseMs: 200 },
    { who: 'गोलू', text: 'सच बोलता हूँ! चार लड्डू मैंने खाए!', emotion: 'panic', pitch: 'high', speed: 'fast', pauseMs: 400 },
    { who: 'Narrator', text: 'धड़ाम! गोलू सीधा माँ की गोद में।', emotion: 'relief', pitch: 'low', speed: 'normal', pauseMs: 250 },
    { who: 'माँ', text: 'शाबाश, सच बोला। वैसे मैंने तो एक भी नहीं खाया।', emotion: 'proud', pitch: 'normal', speed: 'normal', pauseMs: 500 },
    { who: 'Narrator', text: 'और तभी, माँ के पैर हवा में उठने लगे!', emotion: 'twist', pitch: 'low', speed: 'slow', pauseMs: 0 },
  ],
  music: 'Halki dholak aur pizzicato, awaaz se 18 dB neeche; twist par ek second ki khamoshi', caption: 'माँ ने कितने लड्डू खाए होंगे? Comment करो!',
};
export const MAIL = { subject: 'Quick idea for {{SHOP NAME}}', body: 'Hello {{NAME}},\n\nI am writing from Shailesh\'s team about PrintParchi. I would like to understand how your shop handles orders today and show you what we have built.\n\nWould a 10 minute call this week work for you? If this is not useful, just reply "no" and I will not write again.\n\nRegards,\nShailesh', missing: ['Shop ka naam', 'Client ka naam'] };
