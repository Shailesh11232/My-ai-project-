// Series "बिट्टू और लट्टू" — Episode 1: "मम्मी बीमार, नाश्ता हम बनाएँगे!"
// Mummy has a fever, so two brothers make breakfast: square roti, salt tea, a flour explosion — and a warm hug. Original script. Each line = one voice clip; `shot` = camera setup in bittu_lattu_ep1.shots.js.
const BITTU = { name: "hi-IN-MadhurNeural", rate: "+8%", pitch: "+25Hz" };
const LATTU = { name: "hi-IN-SwaraNeural", rate: "+18%", pitch: "+35Hz" };
const MOM = { name: "hi-IN-SwaraNeural", rate: "+5%", pitch: "+0Hz" };
const DADA = { name: "hi-IN-MadhurNeural", rate: "-5%", pitch: "-12Hz" };

export const STORY = {
  name: "bittu_lattu_ep1",
  out: "bittu_lattu_ep1_hindi.mp4",
  endCard: "अगली बार क्या बनाएँ?",
  voice: { engine: "edge", name: "hi-IN-SwaraNeural", rate: "+12%", pitch: "+8Hz" }, // narrator
  sound: (shots) => {
    const at = (id, re) => { const s = shots.find((x) => x.id === id); return s.words.find((w) => re.test(w.w))?.t ?? s.lineStart + 0.5; };
    return {
      sparkles: [at("mom_eats", /^मुस्कुराईं/), at("best_roti", /^प्यार/)],
      poofs: [at("dada_sip", /^धुआँ/), at("flour", /^धड़ाम/)],
      hopefulAt: shots.find((s) => s.id === "mom_eats").lineStart - 0.3,
    };
  },
  lines: [
    { shot: "hook",        text: "आज बिट्टू और लट्टू ने नाश्ता बनाया... और पूरा घर हिल गया!" },
    { shot: "intro",       text: "ये हैं बिट्टू... और ये है छोटा लट्टू!" },
    { shot: "fever",       text: "आज मम्मी को बुखार था। सिर में दर्द भी।" },
    { shot: "promise",     text: "मम्मी, आप आराम करो। आज नाश्ता हम बनाएँगे!", voice: BITTU },
    { shot: "pot_hat",     text: "मुझे सब आता है!", voice: LATTU },
    { shot: "square_roti", text: "और लट्टू ने बनाई... चौकोर रोटी!" },
    { shot: "round",       text: "अरे! रोटी तो गोल होती है!", voice: BITTU },
    { shot: "all_square",  text: "हमारे घर में सब चौकोर है!", voice: LATTU },
    { shot: "salt_tea",    text: "फिर चाय में चीनी की जगह... नमक!" },
    { shot: "dada_sip",    text: "दादाजी ने एक घूँट लिया... और कानों से धुआँ निकला!" },
    { shot: "flour",       text: "तभी आटे का थैला फटा... धड़ाम! सब सफ़ेद!" },
    { shot: "ghost",       text: "मैं भूत नहीं, दादाजी हूँ!", voice: DADA },
    { shot: "sorry",       text: "सॉरी मम्मी... सब गड़बड़ हो गया।", voice: BITTU },
    { shot: "mom_eats",    text: "मम्मी ने चौकोर रोटी खाई... और मुस्कुराईं।" },
    { shot: "best_roti",   text: "ये दुनिया की सबसे अच्छी रोटी है... क्योंकि इसमें प्यार है।", voice: MOM },
    { shot: "tag",         text: "पर कल से चाय... मैं बनाऊँगा!", voice: DADA },
  ],
};
