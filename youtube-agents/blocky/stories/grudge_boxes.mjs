// Story (Hindi) — "इस शहर में, जब तुम किसी से नाराज़ रहते हो, तुम्हें एक भारी डिब्बा उठाकर चलना पड़ता है।"
// In this town, staying angry means carrying a heavy box; the "angriest kid" Leo's stack turns out to be anger at himself. Original script. Each line = one voice clip; `shot` = camera setup in grudge_boxes.shots.js.
export const STORY = {
  name: "grudge_boxes",
  out: "in_this_town_grudge_boxes_hindi.mp4",
  endCard: "किस पर है तुम्हारा डिब्बा?",
  voice: { engine: "edge", name: "hi-IN-SwaraNeural", rate: "+15%", pitch: "+12Hz" },
  sound: (shots) => {
    const at = (id, re) => { const s = shots.find((x) => x.id === id); return s.words.find((w) => re.test(w.w))?.t ?? s.lineStart + 0.5; };
    const all = (id, re) => { const s = shots.find((x) => x.id === id); const t = s.words.filter((w) => re.test(w.w)).map((w) => w.t); return t.length ? t : [s.lineStart + 0.5]; };
    return {
      sparkles: [at("town", /^डिब्बा/), at("makeup", /^गायब/), at("forgive", /^गायब/), ...all("pop", /^पुफ़्फ़/), at("pop", /^हँसने/), at("ending", /^गिरा/)],
      poofs: [at("makeup", /^पुफ़्फ़/), at("forgive", /^पुफ़्फ़/), ...all("pop", /^पुफ़्फ़/), at("ending", /^गिरा/)],
      hopefulAt: shots.find((s) => s.id === "forgive").lineStart - 0.3,
      // recorded sound effects (Kenney impact sounds, see audio.mjs)
      sfx: [
        { t: at("town", /^भारी/), name: "impactWood_heavy", vol: 0.8 },
        { t: at("leo", /^ढेर/), name: "impactWood_light", vol: 0.7 },
        { t: shots.find((s) => s.id === "kitchen").lineStart + 0.2, name: "impactPlate_light", vol: 0.6 },
        { t: shots.find((s) => s.id === "night").lineStart, to: shots.find((s) => s.id === "night").lineStart + 1.8, every: 0.42, name: "footstep_concrete", vol: 0.45 },
        { t: at("gift", /^तोड़/), name: "impactGlass_medium", vol: 0.7 },
        ...[0, 0.2, 0.45, 0.7].map((d) => ({ t: at("ending", /^गिरा/) + d, name: "impactWood_medium", vol: 0.7 })),
      ],
    };
  },
  lines: [
    { shot: "town",    text: "इस शहर में, जब तुम किसी से नाराज़ रहते हो, तुम्हें एक भारी डिब्बा उठाकर चलना पड़ता है।" },
    { shot: "makeup",  text: "पर माफ़ कर दो, और पुफ़्फ़! डिब्बा गायब।" },
    { shot: "mybox",   text: "मेरा भी एक डिब्बा है, लियो के लिए। वो मेरे बर्थडे पर नहीं आया।" },
    { shot: "leo",     text: "और लियो? उसके ऊपर पूरे शहर में डिब्बों का सबसे ऊँचा ढेर है।" },
    { shot: "school",  text: "बच्चे कहते थे, वो सबसे गुस्से वाला बच्चा है। मैंने भी उससे बात करना छोड़ दिया।" },
    { shot: "kitchen", text: "मम्मी बोलीं, डिब्बे ये नहीं बताते कि गुस्सा किस पर है।" },
    { shot: "night",   text: "उस रात, मैंने लियो को लैंप के नीचे अकेले बैठे देखा।" },
    { shot: "twist",   text: "वो रो रहा था। बोला, ये सारे डिब्बे मुझ पर हैं।" },
    { shot: "gift",    text: "मैंने तेरा गिफ्ट तोड़ दिया था, और सॉरी बोलने में शर्म आ रही थी।" },
    { shot: "forgive", text: "मैंने कहा, मैं तुझे माफ़ करता हूँ। और पुफ़्फ़, मेरा डिब्बा गायब!" },
    { shot: "self",    text: "फिर मैंने कहा, अब तू भी खुद को माफ़ कर दे।" },
    { shot: "pop",     text: "और लियो के डिब्बे एक-एक करके, पुफ़्फ़, पुफ़्फ़, पुफ़्फ़! वो हँसने लगा।" },
    { shot: "ending",  text: "उस दिन सबने अपने डिब्बे गिरा दिए। नए साल में, तुम भी कोई डिब्बा मत ले जाना।" },
  ],
};
