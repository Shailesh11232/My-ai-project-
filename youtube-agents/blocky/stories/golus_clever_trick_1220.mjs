// Story written automatically by Gemini (agents/blocky.py). Shots: golus_clever_trick_1220.shots.js (move library).
export const STORY = {
  name: "golus_clever_trick_1220",
  out: "golus_clever_trick_1220.mp4",
  endCard: "गोलू की जगह आप होते तो लाला से पैसे कैसे निकलवाते? कल की कहानी और मजेदार है, Follow कर लो!",
  voice: { engine: "edge", name: "hi-IN-MadhurNeural", rate: "+35%", pitch: "+15Hz" },
  music: { bar: 2.5 },
  sound: (shots) => {
    const at = (id) => (shots.find((s) => s.id === id) || shots[0]).lineStart + 0.6;
    return { sparkles: [].map(at), poofs: ["s07"].map(at), hopefulAt: at("s05") - 0.9 };
  },
  lines: [
  {
    "shot": "s01",
    "text": "लालाजी ने गोलू के पापा के पाँच सौ रुपये ऐंठ लिए थे!"
  },
  {
    "shot": "s02",
    "text": "बोले, 'कल का दूध खट्टा था, अब पैसे भूल जाओ!'"
  },
  {
    "shot": "s03",
    "text": "पापा परेशान थे, पर गोलू चुपचाप लाला की दुकान पर गया।"
  },
  {
    "shot": "s04",
    "text": "उसने दो खाली मटके रखे और कहा, 'पाँच सौ का दही दो!'"
  },
  {
    "shot": "s05",
    "text": "लाला ने कहा, 'मटका छोटा है, दही कहाँ आएगा?'"
  },
  {
    "shot": "s06",
    "text": "गोलू बोला, 'जितनी कल दूध में हवा भरी थी, उतनी निकाल दो!'"
  },
  {
    "shot": "s07",
    "text": "सब ग्राहक लाला पर हँसने लगे और लाला ने पूरे पाँच सौ लौटा दिए!"
  },
  {
    "shot": "s08",
    "text": "पर घर पहुँचकर गोलू ने पापा की जेब में मटके की पर्ची देखी, तो…"
  }
],
};
