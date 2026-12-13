// Story written automatically by Gemini (agents/blocky.py). Shots: clever_kid_trick_1213.shots.js (move library).
export const STORY = {
  name: "clever_kid_trick_1213",
  out: "clever_kid_trick_1213.mp4",
  endCard: "आप होते तो क्या करते?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+20%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "लालची सेठ ने रोहन से पूरे पैसे लिए, पर मिठाई आधी दी!"
  },
  {
    "shot": "s02",
    "text": "रोहन ने चुपचाप डिब्बा उठाया और बिना बोले चलने लगा।"
  },
  {
    "shot": "s03",
    "text": "सेठ पीछे से चिल्लाया, 'अरे लड़के! 500 रुपये कम क्यों दिए?'"
  },
  {
    "shot": "s04",
    "text": "रोहन मुड़ा और बोला, 'चाचा, आपने मिठाई भी तो आधी दी है!'"
  },
  {
    "shot": "s05",
    "text": "सेठ हँसकर बोला, 'कम वजन उठाने में तुम्हें आसानी होगी बेटा!'"
  },
  {
    "shot": "s06",
    "text": "तभी रोहन मुस्कुराया और जेब से 500 रुपये निकाल लिए।"
  },
  {
    "shot": "s07",
    "text": "बोला, 'और कम पैसे गिनने में आपको आसानी होगी चाचा!'"
  },
  {
    "shot": "s08",
    "text": "सेठ का मुँह खुला का खुला रह गया और आसपास के लोग हँस पड़े।"
  }
],
};
