# Road to 33

A daily ACT study app. Plain HTML, CSS, and JavaScript with no build step.

- `index.html` opens directly in a browser, or from any static host.
- `data/` holds all content: test facts, ACT's published score tables, skills, questions, intro, and cards.
- `js/` holds the code. `store.js` saves progress; `scoring.js` and `plan.js` are pure functions.
- `node tools/verify.js` recomputes every Math answer and tests the content, scoring, plan, and storage rules.

**Never rename a storage bucket, a question id, a card id, or a skill id.** Saved progress is keyed on them.

All questions are original. Road to 33 is not affiliated with ACT or Desmos.
KaTeX (MIT license) is included in `vendor/katex`.
