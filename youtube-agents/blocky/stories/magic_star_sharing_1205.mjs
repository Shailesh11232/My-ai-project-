// Story written automatically by Gemini (agents/blocky.py). Shots: magic_star_sharing_1205.shots.js (move library).
export const STORY = {
  name: "magic_star_sharing_1205",
  out: "magic_star_sharing_1205.mp4",
  endCard: "क्या आपने आज किसी की मदद की?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+10%", pitch: "+15Hz" },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s01", "s02", "s08"].map(at), poofs: ["s07"].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "इस शहर में किसी भूखे को खाना खिलाते ही सिर पर जादुई सितारा चमकता है!"
  },
  {
    "shot": "s02",
    "text": "आरव रोज़ अपना टिफिन ज़रूरतमंदों में बाँटता था और चमकता था।"
  },
  {
    "shot": "s03",
    "text": "लेकिन घमंडी लियो हमेशा उस पर हँसता और मज़ाक उड़ाता था।"
  },
  {
    "shot": "s04",
    "text": "एक दिन लियो ने ज़बरदस्ती आरव का पूरा खाना छीनकर खुद खा लिया।"
  },
  {
    "shot": "s05",
    "text": "लेकिन तभी चमत्कार होने के बजाय लियो का पूरा रंग गायब हो गया!"
  },
  {
    "shot": "s06",
    "text": "लियो घबराकर रोने लगा और अपनी लालच पर शर्मिंदा हुआ।"
  },
  {
    "shot": "s07",
    "text": "आरव ने मुस्कुराकर अपना आखिरी सेब भी लियो को खाने को दे दिया।"
  },
  {
    "shot": "s08",
    "text": "उसी पल दोनों के सिर पर ऐसा सितारा चमका जिससे पूरा शहर जगमगा उठा!"
  }
],
};
