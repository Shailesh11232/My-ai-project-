"""Keeps the stream safe for kids.

Viewer messages are checked before Bittu sees them, and Bittu's own answers
are checked before he says them. Anything that fails is dropped or replaced.
"""

import re
import unicodedata

# Long words: blocked if they appear anywhere (also inside other words).
_BLOCK_ANYWHERE = [
    # English
    "fuck", "shit", "bitch", "bastard", "asshole", "dick", "pussy", "porn", "nude", "naked",
    "sexy", "boobs", "slut", "whore", "nigg", "faggot", "retard",
    "suicide", "kill yourself", "cocaine", "heroin", "drugs", "alcohol", "whisky",
    "cigarette", "bomb", "terrorist",
    # Hinglish
    "chutiya", "chutiye", "madarchod", "maderchod", "bhenchod", "behenchod", "bhencho", "behencho",
    "gandu", "gaandu", "bhosdi", "bhosda", "randi", "lavde", "lawde", "lund", "laude", "jhaat",
    "harami", "haramkhor", "kamina", "tatti",
    # Devanagari
    "चूतिया", "चुतिया", "मादरचोद", "बहनचोद", "बहनचो", "भेनचोद", "गांडू", "गाँडू", "भोसड़ी", "भोसडी",
    "रंडी", "लौड़े", "लवडे", "झांट", "हरामी", "हरामखोर", "कमीना", "कुत्ती", "साला", "साली",
    "सेक्स", "नंगा", "नंगी", "शराब", "सिगरेट", "बंदूक",
]

# Short words: blocked only as whole words (so "bc" blocks, but "abc" does not).
_BLOCK_WORD = ["sex", "bc", "mc", "bsdk", "mf", "wtf", "stfu", "chut", "gaand", "gand", "kutta",
               "kill", "cock", "rape", "kys", "beer", "gun", "weed", "dick",
               "kutti", "saala", "saali", "चूत", "गांड", "गाँड", "लंड", "बम"]

# Signs of personal information. Bittu never reads these out.
_PERSONAL = [
    re.compile(r"(?:\+?\d[\s-]?){8,}"),                         # phone numbers
    re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+"),                       # emails
    re.compile(r"(?:https?://|www\.|\.com\b|\.in\b|\.ly\b|t\.me/|wa\.me/)", re.I),  # links
    re.compile(r"\b(?:password|otp|pin code|upi|paytm|address|whatsapp|insta id|snap id)\b", re.I),
    re.compile(r"(?:पासवर्ड|ओटीपी|व्हाट्सएप|घर का पता|अपना पता|तुम्हारा पता|आपका पता)"),
]

SAFE_REPLY = {
    "hindi": "अरे, चलो कुछ मज़ेदार बात करते हैं! क्या आपको एक पहेली सुननी है?",
    "hinglish": "Arre, chalo kuch mazedaar baat karte hain! Kya aapko ek paheli sunni hai?",
    "english": "Hey, let's talk about something fun! Do you want to hear a riddle?",
}


def _normalize(text):
    text = unicodedata.normalize("NFC", text or "").lower()
    # Undo common tricks: f.u.c.k, f u c k, sh1t, b!tch
    tricks = str.maketrans({"1": "i", "!": "i", "3": "e", "4": "a", "@": "a", "0": "o", "$": "s", "5": "s"})
    return text.translate(tricks)


class Safety:
    def __init__(self, extra_words=None, language="hindi"):
        self.anywhere = [w.lower() for w in _BLOCK_ANYWHERE + list(extra_words or [])]
        words = "|".join(re.escape(w) for w in _BLOCK_WORD)
        # \b does not work for Devanagari (vowel signs are not "letters" to Python),
        # so treat the whole Devanagari block as letters.
        letter = r"[^\W_\u0900-\u097F]|[\u0900-\u0963\u0966-\u097F]"
        self.word_re = re.compile(r"(?<!%s)(?:%s)(?!%s)" % (letter, words, letter))
        self.language = language

    def _blocked_word(self, text):
        norm = _normalize(text)
        # Join letters written apart: "f u c k" or "f.u.c.k" -> "fuck" (only runs of single letters)
        squashed = re.sub(r"(?<!\w)(?:\w[\s._*-]+){2,}\w(?!\w)",
                          lambda m: re.sub(r"[\s._*-]+", "", m.group(0)), norm)
        for w in self.anywhere:
            if w in norm or w in squashed:
                return w
        m = self.word_re.search(norm) or self.word_re.search(squashed)
        return m.group(0) if m else None

    def check_viewer(self, author, text):
        """Return None if the message is fine, or a short reason why it is ignored."""
        if not text or not text.strip():
            return "empty"
        if len(text) > 200:
            return "too long"
        for part in (author or "", text):
            word = self._blocked_word(part)
            if word:
                return "blocked word"
        for pattern in _PERSONAL:
            if pattern.search(text):
                return "personal info or link"
        letters = sum(ch.isalpha() for ch in text)
        if letters < 2:
            return "no words"
        return None

    def clean_reply(self, text):
        """Return Bittu's answer if it is safe, else a friendly safe line."""
        if not text or self._blocked_word(text):
            return SAFE_REPLY.get(self.language, SAFE_REPLY["hindi"])
        for pattern in _PERSONAL:
            if pattern.search(text):
                return SAFE_REPLY.get(self.language, SAFE_REPLY["hindi"])
        return text

    def safe_name(self, author):
        """Viewer names are read out loud, so hide names that are not okay."""
        if not author or len(author) > 25 or self._blocked_word(author):
            return {"hindi": "दोस्त", "hinglish": "dost"}.get(self.language, "friend")
        return author.lstrip("@")
