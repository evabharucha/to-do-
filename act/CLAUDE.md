# Working on Road to 33

Technical rules for this folder. The owner's full request and the complete accuracy rules are kept in the project's private files, not in this public repository.

- Work in phases. Stop after each one and wait for the owner to say "next".
- Trust the official practice tests first, then act.org, and nothing else, for test facts. Current enhanced ACT only.
- Read `docs/style-guide.md` before writing a question. Never copy or lightly reword official questions, and never put official text in this repository or in the app.
- Never rename or reuse a storage bucket, question id, card id, or skill id. When a published question is replaced, give the new one a new id (for example `dm22b`), because someone may have answered the old one. Updates must not erase progress.
- Choices use A B C D on odd questions and F G H J on even ones. Only the index is saved.
- Tag anything harder than the real ACT with `x: true`.
- Score estimates are ranges across both published tables. Composite = (E + M + R) / 3, with one half or more rounded up.
- No placeholders, filler, invented facts, or promised scores.
- Before publishing: `node tools/verify.js`, then the overlap check in the style guide, then a blind re-solve of new questions.
- End each phase with an accuracy audit table: official fact, what the app does, source, pass or fail. List what could not be verified.
- Changing how a published template uses its random numbers changes what an old `template~seed` shows. Give a reworked template a new id instead. Wording fixes are fine.
- After changing Math templates, run `node tools/solve-bank.js 600` and add a solver for each new template.
- The page cannot embed real Desmos. Never call the backup grapher Desmos.
