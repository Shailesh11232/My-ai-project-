// Story written automatically by Gemini (agents/blocky.py). Shots: grandpa_silent_sacrifice_1218.shots.js (move library).
export const STORY = {
  name: "grandpa_silent_sacrifice_1218",
  out: "grandpa_silent_sacrifice_1218.mp4",
  endCard: "किसे भेजोगे ये वीडियो?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "दादाजी के उस एक झूठ का सच सुनकर रो दोगे।"
  },
  {
    "shot": "s02",
    "text": "गोलू की नई साइकिल के पैसे अचानक अलमारी से गायब हो गए।"
  },
  {
    "shot": "s03",
    "text": "गोलू को लगा दादाजी ने उसके पैसे अपने लिए रख लिए।"
  },
  {
    "shot": "s04",
    "text": "गुस्से में गोलू रात को दादाजी के कमरे में घुसा।"
  },
  {
    "shot": "s05",
    "text": "पर वहाँ अलमारी में लाल रंग की नई साइकिल छुपा रखी थी!"
  },
  {
    "shot": "s06",
    "text": "और पास में दादाजी की पुरानी घड़ी बेचने की रसीद थी।"
  },
  {
    "shot": "s07",
    "text": "दादाजी ने गोलू के सपने के लिए अपनी आख़िरी निशानी बेच दी।"
  },
  {
    "shot": "s08",
    "text": "क्या आपके घर में भी ऐसा प्यार करने वाला कोई है?"
  }
],
};
