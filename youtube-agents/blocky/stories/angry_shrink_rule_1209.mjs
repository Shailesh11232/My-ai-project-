// Story written automatically by Gemini (agents/blocky.py). Shots: angry_shrink_rule_1209.shots.js (move library).
export const STORY = {
  name: "angry_shrink_rule_1209",
  out: "angry_shrink_rule_1209.mp4",
  endCard: "किस गुस्सैल दोस्त को भेजोगे?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+20%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s06"].map(at), poofs: ["s01", "s03", "s07"].map(at), hopefulAt: at("s04") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "इस शहर में गुस्सा करते ही इंसान खिलौने जितना छोटा हो जाता है!"
  },
  {
    "shot": "s02",
    "text": "स्कूल में दोस्त ने चिढ़ाया, तो मुझे तेज़ गुस्सा आ गया।"
  },
  {
    "shot": "s03",
    "text": "मैं चिल्लाया, और पूफ़! मैं चींटी जितना छोटा हो गया!"
  },
  {
    "shot": "s04",
    "text": "सब हँसने लगे और मैं डरकर बेंच के नीचे छुप गया।"
  },
  {
    "shot": "s05",
    "text": "तभी मम्मी आई और डाँटने की जगह प्यार से गोदी में उठाया।"
  },
  {
    "shot": "s06",
    "text": "मेरा गुस्सा ठंडा होते ही, मैं तुरंत वापस बड़ा हो गया!"
  },
  {
    "shot": "s07",
    "text": "पर तभी घर पहुँचते ही दादाजी टीवी पर चिल्लाए और छोटे हो गए!"
  }
],
};
