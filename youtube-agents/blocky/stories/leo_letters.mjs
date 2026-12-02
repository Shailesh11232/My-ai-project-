// Story #3 (Hindi) — "इस शहर में, जब भी तुम किसी से प्यारी बात कहते हो, तुम थोड़े लंबे हो जाते हो।"
// In this town, every kind word you say makes you a little taller. Leo is the shortest kid in school...
// Original script. Each line = one voice clip; `shot` = camera setup in leo_letters.shots.js.
export const STORY = {
  name: "leo_letters",
  out: "in_this_town_leo_letters_hindi.mp4",
  endCard: "लियो का दोस्त बनोगे?",
  voice: { engine: "edge", name: "hi-IN-SwaraNeural", rate: "+15%", pitch: "+12Hz" },
  sound: (shots) => {
    const at = (id, re) => { const s = shots.find((x) => x.id === id); return s.words.find((w) => re.test(w.w))?.t ?? s.lineStart + 0.5; };
    return {
      sparkles: [at("town", /^लंबे/), at("mayor", /^लंबे/), at("grow", /^बढ़ने/), at("ending", /^दिल/)],
      poofs: [],
      hopefulAt: shots.find((s) => s.id === "read").lineStart - 0.3,
    };
  },
  lines: [
    { shot: "town",   text: "इस शहर में, जब भी तुम किसी से प्यारी बात कहते हो, तुम थोड़े लंबे हो जाते हो।" },
    { shot: "mayor",  text: "हमारे मेयर रोज़ मीठे भाषण देते हैं। वो शहर में सबसे लंबे हैं।" },
    { shot: "leo",    text: "और फिर है मेरा दोस्त लियो। वो पूरे स्कूल में सबसे छोटा है।" },
    { shot: "school", text: "बच्चे कहते थे, लियो ने कभी किसी से अच्छी बात नहीं कही। और मैंने भी मान लिया।" },
    { shot: "ahead",  text: "मैंने उससे दूर रहना शुरू कर दिया।" },
    { shot: "sneak",  text: "फिर एक रात, मैंने उसे चुपके से घर से निकलते देखा।" },
    { shot: "notes",  text: "वो हर दरवाज़े पर एक छोटी सी चिट्ठी छोड़ रहा था।" },
    { shot: "mine",   text: "मेरे दरवाज़े पर भी एक थी। लिखा था, तुम मेरे सबसे अच्छे दोस्त हो।" },
    { shot: "why",    text: "तब मुझे याद आया। लियो बोल नहीं सकता। वो कभी बोल ही नहीं पाया।" },
    { shot: "read",   text: "अगले दिन, मैंने उसकी हर चिट्ठी पूरे स्कूल के सामने ज़ोर से पढ़ी।" },
    { shot: "grow",   text: "और पहली बार, लियो बढ़ने लगा। बढ़ता गया, बढ़ता गया।" },
    { shot: "ending", text: "क्योंकि प्यारी बातें आवाज़ से नहीं, दिल से निकलती हैं।" },
  ],
};
