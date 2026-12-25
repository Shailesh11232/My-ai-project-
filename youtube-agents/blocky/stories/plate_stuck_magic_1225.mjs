// Story written automatically by Gemini (agents/blocky.py). Shots: plate_stuck_magic_1225.shots.js (move library).
export const STORY = {
  name: "plate_stuck_magic_1225",
  out: "plate_stuck_magic_1225.mp4",
  endCard: "आपके घर में हरी सब्ज़ी से कौन भागता है? कल सुबह 8 बजे घड़ी का रहस्य… Follow करो!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s05"].map(at), poofs: [].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "दादाजी बोले, 'झूठ मत बोल गोलू, सब्ज़ी छोड़ते ही थाली चिपक गई थी!'"
  },
  {
    "shot": "s02",
    "text": "गोलू चिल्लाया, 'पर टिंडे खाए किसने? थाली तो खुद भागी!'"
  },
  {
    "shot": "s03",
    "text": "इस शहर में खाना बर्बाद करते ही बर्तन हाथों से चिपक जाते हैं।"
  },
  {
    "shot": "s04",
    "text": "गोलू थाली छुपाने बाहर भागा, तभी मम्मी की नज़र पड़ गई।"
  },
  {
    "shot": "s05",
    "text": "मम्मी ने प्यार से निवाला खिलाया, और थाली फौरन छूट गई!"
  },
  {
    "shot": "s06",
    "text": "सब हँसे कि गोलू सुधर गया और किस्सा खत्म हुआ।"
  },
  {
    "shot": "s07",
    "text": "पर असली कहानी तो अब खुली, दादाजी की थाली भी चिपकी थी!"
  },
  {
    "shot": "s08",
    "text": "दादाजी बोले, 'करेला किसने छुपाया?' कल बोलेगी घड़ी… Follow करो!"
  }
],
};
