// Story written automatically by Gemini (agents/blocky.py). Shots: mummy_ki_chappal_1221.shots.js (move library).
export const STORY = {
  name: "mummy_ki_chappal_1221",
  out: "mummy_ki_chappal_1221.mp4",
  endCard: "गोलू की जगह आप क्या करते? कल का नियम और भी खतरनाक है... Follow कर लो!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: ["s05"].map(at), hopefulAt: at("s04") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "सुबह तक सब ठीक था, पर तभी मम्मी का फोन गायब हो गया!"
  },
  {
    "shot": "s02",
    "text": "गोलू ने चुपके से सोफे के पीछे फोन छुपा दिया था।"
  },
  {
    "shot": "s03",
    "text": "किसी को नहीं पता था कि दादाजी सब देख रहे थे!"
  },
  {
    "shot": "s04",
    "text": "मम्मी ने फोन पर डायल किया, और तभी सोफे से घंटी बजी!"
  },
  {
    "shot": "s05",
    "text": "पर असली ट्विस्ट तो तब आया जब मम्मी की चappal हवा में उड़ी!"
  },
  {
    "shot": "s06",
    "text": "दादाजी हँसने लगे और बोले, बेटा, आज बचना मुश्किल है!"
  }
],
};
