// Story written automatically by Gemini (agents/blocky.py). Shots: midnight_gulab_jamun_1217.shots.js (move library).
export const STORY = {
  name: "midnight_gulab_jamun_1217",
  out: "midnight_gulab_jamun_1217.mp4",
  endCard: "किसे भेजोगे ये?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "रात बारह बजे स्टोर रूम में खटपट हुई, और तीसरी आवाज़ ने होश उड़ा दिए!"
  },
  {
    "shot": "s02",
    "text": "गोलू और दादाजी टॉर्च लेकर दबे पाँव आगे बढ़े।"
  },
  {
    "shot": "s03",
    "text": "दरवाज़ा खोलते ही अंदर एक काली परछाईं हिल रही थी!"
  },
  {
    "shot": "s04",
    "text": "दादाजी ने डंडा उठाया, पर वो साया और पास आने लगा।"
  },
  {
    "shot": "s05",
    "text": "तभी टॉर्च की रोशनी पड़ते ही सब सन्न रह गए!"
  },
  {
    "shot": "s06",
    "text": "मम्मी रात को चोरी-छिपे गरम-गरम गुलाब जामुन खा रही थीं!"
  },
  {
    "shot": "s07",
    "text": "दादाजी हँसकर बोले, 'महारानी, भूत बनकर मिठाई कौन खाता है?'"
  },
  {
    "shot": "s08",
    "text": "क्या आपके घर में भी ऐसा मिठास वाला भूत है?"
  }
],
};
