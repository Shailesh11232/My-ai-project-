"""The repetition check: new stories are compared with the previous 10 hooks/twists/endings.

Run from the youtube-agents folder:   python -m unittest discover -s tests -v
"""
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from agents import repetition  # noqa: E402


def write(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")


class OverlapTests(unittest.TestCase):
    def test_paraphrased_hook_is_flagged(self):
        draft = repetition.fingerprint_from_lines(
            "झूठ बोलते ही परछाई भाग गई 😱",
            ["सुनो! झूठ बोलते ही परछाई भाग गई!", "गोलू हैरान रह गया।", "आखिर में सच बोला।"])
        history = [repetition.fingerprint(title="झूठ बोला तो परछाई गायब 😱",
                                          hook="सुनो! झूठ बोला तो परछाई गायब!")]
        score, matched, _ = repetition.check(draft, history)
        self.assertGreaterEqual(score, repetition.threshold())
        self.assertEqual(matched["title"], history[0]["title"])

    def test_different_story_passes(self):
        draft = repetition.fingerprint_from_lines(
            "पतंग कटते ही बादल बरस पड़े 😱",
            ["देखो! पतंग कटते ही बादल बरस पड़े!", "छत पर सब भीग गए।", "दादाजी हँस पड़े।"])
        history = [repetition.fingerprint(title="झूठ बोला तो परछाई गायब 😱",
                                          hook="सुनो! झूठ बोला तो परछाई गायब!",
                                          ending="आखिर में सच बोलकर परछाई लौट आई।")]
        score, _, _ = repetition.check(draft, history)
        self.assertLess(score, repetition.threshold())

    def test_repeated_ending_is_flagged_even_with_a_new_hook(self):
        draft = repetition.fingerprint_from_lines(
            "घड़ी उल्टी चलने लगी 😱",
            ["रुको! घड़ी उल्टी चलने लगी!", "समय पीछे भागा।", "मम्मी ने सच बताया और सब ठीक हो गया।"])
        history = [repetition.fingerprint(title="बंद कमरे की आवाज़ 😱",
                                          ending="मम्मी ने सच बताया, सब ठीक हो गया!")]
        score, _, field = repetition.check(draft, history)
        self.assertGreaterEqual(score, repetition.threshold())
        self.assertIn("ending", field)

    def test_episodic_threshold_is_higher(self):
        self.assertGreater(repetition.threshold(episodic=True), repetition.threshold())


class HistoryTests(unittest.TestCase):
    def test_recent_history_merges_sources_and_keeps_last_ten(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            queue, stories = root / "queue", root / "stories"
            write(root / "published.json",
                  [{"title": f"पुरानी कहानी {i} 😱 | Hindi Story #shorts",
                    "uploaded_at": f"2026-12-{i + 1:02d}T00:00:00+00:00"} for i in range(12)])
            write(root / "blocky_done.json",
                  {"plate_1225": {"title": "सब्ज़ी छोड़ते ही थाली चिपक गई 😱",
                                  "at": "2026-12-25T17:18:10+00:00"}})
            write(queue / "b1" / "meta.json",
                  {"style": "story", "title": "सब्ज़ी छोड़ते ही थाली चिपक गई 😱 | Hindi Story #shorts",
                   "description": "शर्मा परिवार की एक नई कहानी ✨\n\nथाली चिपक गई!\n\n#shorts",
                   "end_card": "सब्ज़ी से कौन भागता है?", "story": "plate_1225",
                   "created_at": "2026-12-25T17:18:07+00:00"})
            stories.mkdir(parents=True)
            (stories / "plate_1225.mjs").write_text(
                'export const STORY = { lines: [\n'
                '  { shot: "s01", text: "देखो! सब्ज़ी छोड़ते ही थाली चिपक गई!" },\n'
                '  { shot: "s02", text: "गोलू ने थाली खींची।" },\n'
                '  { shot: "s03", text: "दादाजी बोले, नियम सबके लिए है।" },\n'
                '  { shot: "s04", text: "गोलू ने सब्ज़ी खाई, थाली छूट गई।" },\n]};\n',
                encoding="utf-8")
            history = repetition.recent_history(queue, root / "blocky_done.json",
                                                root / "published.json", stories)
        self.assertEqual(len(history), 10)
        newest = history[-1]                       # queue+done+published dedupe to one entry
        self.assertEqual(newest["title"], "सब्ज़ी छोड़ते ही थाली चिपक गई 😱")
        self.assertIn("थाली चिपक गई", newest["hook"])      # hook parsed from the story .mjs
        self.assertIn("थाली छूट गई", newest["ending"])
        self.assertNotIn("नई कहानी", newest["description"])  # boilerplate stripped

    def test_prompt_block_lists_hook_twist_ending_and_the_rule(self):
        history = [repetition.fingerprint(title="थाली चिपक गई 😱", hook="देखो! थाली चिपक गई!",
                                          twist="नियम सबके लिए है", ending="थाली छूट गई।")]
        block = repetition.prompt_block(history)
        for needle in ("REPETITION CHECK", "previous 1 stories", "hook:", "twist/conflict:",
                       "ending:", "change the premise, conflict or ending"):
            self.assertIn(needle, block)
        self.assertIn("continuing series", repetition.prompt_block(history, episodic=True))
        self.assertEqual(repetition.prompt_block([]), "")


if __name__ == "__main__":
    unittest.main()
