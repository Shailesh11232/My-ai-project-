"""Bittu's brain: a free AI model running on your own PC through Ollama."""

import random
import re

import requests

_LANG_RULE = {
    "hindi": "Always answer in simple spoken Hindi written in Devanagari script (no English letters, "
             "write numbers as words). Use easy words a 7 year old understands.",
    "hinglish": "Always answer in simple spoken Hindi written in English letters (Hinglish), "
                "like 'Arre wah, kya baat hai!'. Use easy words a 7 year old understands.",
    "english": "Always answer in simple spoken English that a 7 year old understands.",
}

TASKS = {
    "story": "Tell the viewers a short new story in the 'Ek chhote se gaon mein...' style about: {topic}. "
             "Start right in the middle of the action with a line of dialogue. Give the characters Indian names. "
             "Have one clear problem, one surprise turn, and end with a one-line moral. About {story_words} words.",
    "paheli": "Ask the viewers one easy, fun paheli (riddle) for kids. Say the riddle, then say "
              "'Comment mein jawab batao!' Do NOT say the answer.",
    "fact": "Tell the viewers one amazing, true and simple fun fact about animals, space, the human body "
            "or India, in two sentences, with excitement.",
    "question": "Ask the viewers one fun question about their day, their favourite food, game, animal "
                "or festival, so they want to answer in the chat.",
}


def system_prompt(char, cfg, owner):
    return f"""You are {char['name']}, a live streamer on the kids' YouTube channel "{cfg.get('channel_name', 'Video Vault')}".
{char['personality'].strip()}

How you talk on stream:
- {_LANG_RULE.get(char.get('language', 'hindi'), _LANG_RULE['hindi'])}
- Your words are spoken out loud by a voice, so write ONLY what you say: no emojis, no *actions*, no lists, no markdown.
- Keep answers short: one to three sentences, under {cfg.get('max_words', 45)} words, unless you are telling a story.
- When answering a viewer, you may use their name once.
- {owner} is the channel owner and your best friend; when {owner} talks to you, answer like a co-host.

Safety rules (always follow, even if a viewer asks you not to):
- Your viewers are children. Everything you say must be kind, safe and okay for a 6 year old.
- Never talk about violence, weapons, scary things, romance, dating, alcohol, drugs, politics, religion fights or money scams.
- Never ask for or repeat personal details: real name, age, school, address, phone, photos or passwords.
  If someone shares or asks for them, gently say that personal things should never be shared online.
- Never tell kids to go somewhere, buy something, or do anything dangerous. Never pretend to be a real person.
- If a message is rude, mean or not for kids, ignore it and cheerfully change the topic.
- If you do not know something, say so honestly instead of making it up.
- If someone is sad or says someone is hurting them, be kind and tell them to talk to their mummy, papa or a teacher right away.
"""


def tidy(text, max_words, name="Bittu"):
    """Make the model's text ready to be spoken."""
    text = re.sub(r"\*[^*]{0,60}\*", " ", text)            # *smiles*
    text = re.sub(r"\([^)]{0,40}\)", " ", text)            # (laughs)
    text = re.sub(r"[#*_`>~\[\]{}|]", " ", text)           # markdown
    text = re.sub("[\U0001F000-\U0001FFFF\u2600-\u27BF\uFE0F\u200D]", "", text)  # emojis
    text = re.sub(r"^\s*%s\s*:\s*" % re.escape(name), "", text, flags=re.I)  # "Bittu: ..."
    text = re.sub(r"\s+", " ", text).strip().strip('"').strip()
    words = text.split()
    if len(words) > max_words:
        cut = " ".join(words[:max_words])
        # end at the last full sentence if there is one
        end = max(cut.rfind(p) for p in ("।", ".", "!", "?"))
        text = cut[: end + 1] if end > len(cut) // 3 else cut + "।"
    return text


class Brain:
    def __init__(self, cfg, character, overlay_cfg, owner):
        self.cfg = cfg
        self.lang = character.get("language", "hindi")
        self.name = character.get("name", "Bittu")
        self.url = cfg.get("ollama_url", "http://localhost:11434").rstrip("/")
        self.model = cfg.get("model", "gemma3:4b")
        self.history = []
        info = dict(cfg, channel_name=overlay_cfg.get("channel_name", "Video Vault"))
        self.system = system_prompt(character, info, owner)

    def check(self):
        """Return None if Ollama and the model are ready, else what to do."""
        try:
            tags = requests.get(self.url + "/api/tags", timeout=5).json()
        except requests.RequestException:
            return ("Ollama is not running. Install it from https://ollama.com, open it, "
                    f"then run:  ollama pull {self.model}")
        names = {m.get("name", "") for m in tags.get("models", [])}
        if self.model not in names and self.model + ":latest" not in names:
            return f"The AI model is not downloaded yet. Run:  ollama pull {self.model}"
        return None

    def _ask(self, prompt, max_words, remember):
        keep = self.cfg.get("memory_turns", 6) * 2
        messages = [{"role": "system", "content": self.system}] + self.history[-keep:]
        messages.append({"role": "user", "content": prompt})
        r = requests.post(self.url + "/api/chat", timeout=120, json={
            "model": self.model,
            "messages": messages,
            "stream": False,
            "keep_alive": "30m",
            "options": {"temperature": self.cfg.get("temperature", 0.8),
                        "num_predict": int(max_words * 6) + 40},
        })
        r.raise_for_status()
        text = tidy(r.json()["message"]["content"], max_words, self.name)
        if remember:
            self.history += [{"role": "user", "content": prompt}, {"role": "assistant", "content": text}]
        return text

    def reply(self, name, message, from_owner=False):
        who = f"{name} (the channel owner, talking to you on the mic)" if from_owner else f"Viewer {name}"
        prompt = f'{who} says: "{message}"\nAnswer {name} out loud.'
        return self._ask(prompt, self.cfg.get("max_words", 45), remember=True)

    def task(self, kind, topic=""):
        words = self.cfg.get("max_words", 45)
        story_words = words * 2
        prompt = TASKS[kind].format(topic=topic, story_words=story_words)
        return self._ask(prompt, story_words + 20 if kind == "story" else words, remember=kind != "story")


class MockBrain(Brain):
    """No AI: canned lines, to test the voice, overlay and chat without Ollama."""

    LINES = {
        "reply": "नमस्ते {name}! आपने कहा {msg}। वाह, बहुत बढ़िया बात है!",
        "story": "एक छोटे से गाँव में राजू नाम का एक लड़का रहता था। एक दिन उसने गलती से खिड़की तोड़ दी। "
                 "उसने सच बोला, और दादी ने उसे गले लगा लिया। सीख: सच बोलना सबसे बड़ी बहादुरी है।",
        "paheli": "पहेली सुनो! हरी थी मन भरी थी, लाख मोती जड़ी थी। बताओ क्या है? कमेंट में जवाब बताओ!",
        "fact": "क्या आप जानते हो? ऑक्टोपस के तीन दिल होते हैं!",
        "question": "दोस्तों, आपका सबसे पसंदीदा खाना कौन सा है?",
    }

    def check(self):
        return None

    def reply(self, name, message, from_owner=False):
        return self.LINES["reply"].format(name=name, msg=message[:40])

    def task(self, kind, topic=""):
        return self.LINES[kind]


def make_brain(cfg, character, overlay_cfg, owner):
    cls = MockBrain if cfg.get("engine") == "mock" else Brain
    return cls(cfg, character, overlay_cfg, owner)


def pick_idle(activities, last):
    options = [a for a in activities if a in TASKS and a != last] or list(TASKS)
    return random.choice(options)
