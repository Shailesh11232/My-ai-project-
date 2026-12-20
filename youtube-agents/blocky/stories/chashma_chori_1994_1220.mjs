// Story written automatically by Gemini (agents/blocky.py). Shots: chashma_chori_1994_1220.shots.js (move library).
export const STORY = {
  name: "chashma_chori_1994_1220",
  out: "chashma_chori_1994_1220.mp4",
  endCard: "क्या आपने असली चोर का अंदाज़ा लगा लिया था? 🤔",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: ["s08"].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "1994 में मम्मी गोलू पर चिल्लाईं, 'तुमने ही दादाजी का चश्मा छुपाया है!'"
  },
  {
    "shot": "s02",
    "text": "एक दिन पहले, मेरा पीतल वाला चश्मा तुलसी के पास से ग़ायब हुआ।"
  },
  {
    "shot": "s03",
    "text": "गोलू के हाथों में मिट्टी थी, इसलिए सबने उसी पर शक किया।"
  },
  {
    "shot": "s04",
    "text": "गोलू रोते हुए बोला, 'मैंने तो चश्मा छूआ भी नहीं!'"
  },
  {
    "shot": "s05",
    "text": "तभी नीम के पेड़ पर तोता दिखा, जिसकी चोंच में मेरा चश्मा था!"
  },
  {
    "shot": "s06",
    "text": "सब समझे चोर तोता है... पर असली कहानी तो अब शुरू हुई!"
  },
  {
    "shot": "s07",
    "text": "तोता वहीं झपटता था, जहाँ गोलू रोज़ मीठा अमरूद छुपाता था!"
  },
  {
    "shot": "s08",
    "text": "यानी मम्मी सच चिल्लाई थीं, 'तुमने ही दादाजी का चश्मा छुपाया है!'"
  }
],
};
