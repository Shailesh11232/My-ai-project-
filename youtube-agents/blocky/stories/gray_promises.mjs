// Story #1 — "In this town, every time you break a promise, you turn a little gray."
// Original script. Each line = one voice clip; `shot` = which camera setup plays under it.
export const STORY = {
  name: "gray_promises",
  out: "in_this_town_gray_promises.mp4",
  endCard: "WOULD YOU HOLD HER HAND?",
  // sound cues from the timeline
  sound: (shots) => {
    const last = shots[shots.length - 1];
    return {
      poofs: shots.flatMap((s) => s.words.filter((w) => /^gray[.!]?$/i.test(w.w) && s.id !== "mayor" && s.id !== "mom").map((w) => w.t)),
      sparkles: [last.words.find((w) => /^single/i.test(w.w))?.t ?? last.lineEnd - 1],
      hopefulAt: shots.find((s) => s.id === "hug").lineStart - 0.3,
    };
  },
  lines: [
    { shot: "town",     text: "In this town, every time you break a promise, you turn a little gray." },
    { shot: "leo",      text: "My friend Leo promised he'd be on time. He wasn't. Gray." },
    { shot: "mayor",    text: "Our mayor promised a new park. He's gray from head to toe." },
    { shot: "mom",      text: "And then there's my mom. My mom is the grayest person in town." },
    { shot: "school",   text: "Kids at school said she must be the biggest liar alive. And I believed them." },
    { shot: "ahead",    text: "I stopped walking with her. I walked ten steps ahead, so nobody would know she was mine." },
    { shot: "plate",    text: "Then one night, there was only one plate of food. She pushed it to me. I'll eat later, she said." },
    { shot: "never",    text: "She never did. Gray." },
    { shot: "listen",   text: "That's when I started listening." },
    { shot: "promises", text: "I'll rest tomorrow. Gray. I'll buy new shoes next month. Gray. Don't worry about me. Gray." },
    { shot: "hug",      text: "Every promise she broke, she broke for me." },
    { shot: "gate",     text: "Today, I held her hand at the school gate. The kids laughed." },
    { shot: "honest",   text: "I told them, she's the most honest person I know. She never broke a single promise to me." },
  ],
};
