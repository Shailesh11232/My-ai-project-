// Story written automatically by Gemini (agents/blocky.py). Shots: magic_star_kindness_1205.shots.js (move library).
export const STORY = {
  name: "magic_star_kindness_1205",
  out: "magic_star_kindness_1205.mp4",
  endCard: "क्या आपने आज किसी की मदद की?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+10%", pitch: "+15Hz" },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s01", "s09", "s10", "s11"].map(at), poofs: ["s08"].map(at), hopefulAt: at("s07") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "इस शहर में अगर आप बिना दिखाए किसी की मदद करो, तो जादू होता है!"
  },
  {
    "shot": "s02",
    "text": "हमारे स्कूल का बंटी हमेशा छोटे बच्चों का टिफिन छीनकर खा जाता था।"
  },
  {
    "shot": "s03",
    "text": "एक दिन दादाजी ने मेरे लिए बहुत प्यार से ख़ास टिफिन बनाया।"
  },
  {
    "shot": "s04",
    "text": "लेकिन बंटी ने वो टिफिन भी मुझसे ज़बरदस्ती छीन लिया।"
  },
  {
    "shot": "s05",
    "text": "मैं भूखा पेट उदास होकर पार्क की बेंच पर बैठ गया।"
  },
  {
    "shot": "s06",
    "text": "तभी वहाँ एक छोटी बच्ची आई जो बहुत भूखी लग रही थी।"
  },
  {
    "shot": "s07",
    "text": "बंटी दूर खड़ा होकर मज़े से मेरा खाना खा रहा था।"
  },
  {
    "shot": "s08",
    "text": "तभी अचानक बंटी का हाथ फिसला और सारा टिफिन मिट्ठी में गिर गया!"
  },
  {
    "shot": "s09",
    "text": "मैंने अपनी जेब में रखा अकेला बिस्कुट निकाला और उस बच्ची को दे दिया।"
  },
  {
    "shot": "s10",
    "text": "उसी पल मेरे चारों तरफ़ सुनहरी जादुई रोशनी चमकने लगी!"
  },
  {
    "shot": "s11",
    "text": "असली ख़ासियत छीनकर खाने में नहीं, बल्कि दिल से बाँटने में है।"
  }
],
};
