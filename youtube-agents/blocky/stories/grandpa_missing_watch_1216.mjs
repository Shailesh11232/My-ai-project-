// Story written automatically by Gemini (agents/blocky.py). Shots: grandpa_missing_watch_1216.shots.js (move library).
export const STORY = {
  name: "grandpa_missing_watch_1216",
  out: "grandpa_missing_watch_1216.mp4",
  endCard: "क्या आपने सुराग ढूँढा?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: [].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "दादाजी रो रहे थे और मम्मी पुलिस को फोन मिला रही थीं!"
  },
  {
    "shot": "s02",
    "text": "सुबह दादाजी की 50 साल पुरानी सोने की घड़ी अलमारी से ग़ायब हो गई।"
  },
  {
    "shot": "s03",
    "text": "मम्मी चिल्लाई- 'गोलू! तिजोरी की चाबी तेरे जेब में क्या कर रही है?'"
  },
  {
    "shot": "s04",
    "text": "गोलू बोला- 'मम्मी ने सुबह लाल डिब्बा कूड़ेदान में छुपाया था!'"
  },
  {
    "shot": "s05",
    "text": "सब आपस में लड़ने लगे, पर गोलू की नज़र चाय की पत्ती के डिब्बे पर गई।"
  },
  {
    "shot": "s06",
    "text": "उस डिब्बे पर दादाजी के चश्मे का निशान था और घड़ी उसी में छिपी थी!"
  },
  {
    "shot": "s07",
    "text": "दादाजी मुस्कुराए- 'मम्मी इसे बाज़ार में बेचने वाली थी, इसलिए छुपाया!'"
  },
  {
    "shot": "s08",
    "text": "क्या आपने दादाजी का चश्मा ध्यान से देखा था?"
  }
],
};
