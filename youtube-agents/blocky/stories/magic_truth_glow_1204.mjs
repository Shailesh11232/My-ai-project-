// Story written automatically by Gemini (agents/blocky.py). Shots: magic_truth_glow_1204.shots.js (move library).
export const STORY = {
  name: "magic_truth_glow_1204",
  out: "magic_truth_glow_1204.mp4",
  endCard: "क्या आप हमेशा सच बोलते हैं?",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+10%", pitch: "+15Hz" },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: ["s01", "s08", "s09", "s11", "s12"].map(at), poofs: [].map(at), hopefulAt: at("s08") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "इस शहर में, जब भी कोई सच बोलता है, वो जादुई रूप से चमकने लगता है!"
  },
  {
    "shot": "s02",
    "text": "लेकिन जो झूठ बोलता है, उसका सारा रंग गायब हो जाता है।"
  },
  {
    "shot": "s03",
    "text": "एक दिन स्कूल में टीचर का पसंदीदा गमला टूट गया।"
  },
  {
    "shot": "s04",
    "text": "टीचर ने गुस्से में पूछा, 'ये गमला किसने तोड़ा?'"
  },
  {
    "shot": "s05",
    "text": "डर के मारे बी1 ने तुरंत झूठ बोल दिया, 'मैंने नहीं तोड़ा!'"
  },
  {
    "shot": "s06",
    "text": "झूठ बोलते ही बी1 का रंग उड़ गया और वो पूरा धूसर हो गया!"
  },
  {
    "shot": "s07",
    "text": "सब उस पर हंसने लगे, पर मुझे उसके लिए बहुत बुरा लगा।"
  },
  {
    "shot": "s08",
    "text": "मैंने आगे आकर कहा, 'सर, मेरी बॉल से गमला टूटा था, मुझे माफ कर दीजिए।'"
  },
  {
    "shot": "s09",
    "text": "सच कहते ही पूरा कमरा सुनहरी रोशनी से जगमगा उठा!"
  },
  {
    "shot": "s10",
    "text": "बी1 ने भी अपनी गलती मानी और कहा, 'सॉरी, झूठ बोलने के लिए।'"
  },
  {
    "shot": "s11",
    "text": "माफ करते ही बी1 का असली रंग भी वापस आ गया!"
  },
  {
    "shot": "s12",
    "text": "याद रखो दोस्तों, सच बोलने में ही सबसे बड़ा जादू होता है!"
  }
],
};
