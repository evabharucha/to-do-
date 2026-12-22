# Road to 33

A daily ACT study app. Plain HTML, CSS, and JavaScript with no build step.

- `index.html` opens directly in a browser, or from any static host.
- `data/` holds all content: test facts, ACT's published score tables, skills, questions, intro, and cards.
- `js/` holds the code. `store.js` saves progress; `scoring.js` and `plan.js` are pure functions.
- `data/math/` holds the Math lessons and 105 question templates. `js/gen.js` turns a template and a seed into a question, so progress stores only `template~seed`.
- `data/english/`, `data/reading/`, and `data/passages/` hold English and Reading lessons, questions, and timed passages. `js/items.js` puts those fixed questions in the same bank, as `group~seed`, where `seed % 1000` is the item. Never reorder or remove items; add new ones at the end.
- `data/guides.js` holds the strategy guides.
- `data/desmos.js` holds Desmos Academy. `js/grapher.js` is a small backup grapher, which is not Desmos. `js/course.js` runs lessons, quizzes, practice, and drills.
- `node tools/solve-bank.js 600` solves 600 versions of every template with separate code and compares the keys.
- `node tools/verify.js` recomputes every Math answer and tests the content, scoring, plan, and storage rules.

**Never rename a storage bucket, a question id, a card id, a template id, a Desmos lesson id, or a skill id.** Saved progress is keyed on them.

All questions are original. Road to 33 is not affiliated with ACT or Desmos.
KaTeX (MIT license) is included in `vendor/katex`.
