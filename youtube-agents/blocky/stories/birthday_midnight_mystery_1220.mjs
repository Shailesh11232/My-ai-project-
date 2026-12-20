// Story written automatically by Gemini (agents/blocky.py). Shots: birthday_midnight_mystery_1220.shots.js (move library).
export const STORY = {
  name: "birthday_midnight_mystery_1220",
  out: "birthday_midnight_mystery_1220.mp4",
  endCard: "मम्मी का शक गलत निकला! क्या आप इस पिल्ले को अपनाते? कल का नियम और अजीब है… Follow करो!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "दादाजी के बर्थडे पर रात 12 बजे आई तीसरी आवाज़ ने सब बदल दिया!"
  },
  {
    "shot": "s02",
    "text": "मम्मी गुस्से में बोलीं, 'गोलू, तू रात को केक चुरा रहा है?'"
  },
  {
    "shot": "s03",
    "text": "गोलू डरकर बोला, 'मम्मी, मैं तो आपके सामने हूँ, फिर बाहर कौन है?'"
  },
  {
    "shot": "s04",
    "text": "तभी दरवाज़े के पीछे एक भयानक काली परछाई हिली!"
  },
  {
    "shot": "s05",
    "text": "मम्मी चीखीं, 'ज़रूर कोई भूत है!' गोलू बोला, 'रुको, मैं देखता हूँ!'"
  },
  {
    "shot": "s06",
    "text": "गोलू ने लाइट जलाई, तो सामने दादाजी खड़े थे!"
  },
  {
    "shot": "s07",
    "text": "दादाजी मुस्कुराए, 'बाहर ठंड में ये छोटा पिल्ला रो रहा था!'"
  },
  {
    "shot": "s08",
    "text": "मम्मी का सारा शक धरा रह गया! आप होते तो क्या करते? Follow करो!"
  }
],
};
