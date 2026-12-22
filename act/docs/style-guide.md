# Style guide for original questions

Written from the official Practice Tests 1 and 2 (read in full) and the Math sections of Tests 3 and 4. It describes patterns only. Never paste official text into this repository.

## All sections
- Four choices. Letters alternate: A B C D on odd questions, F G H J on even ones.
- Wrong answers come from a real mistake (a skipped step, a detail from the wrong place, a right verdict with a wrong reason). No joke answers, and no answer that is wrong only because it is silly.
- Do not write anything harder than the hardest official items. If one is kept for stretch practice, tag it `x: true` ("harder than the real ACT"). It then stays out of full tests and score estimates.
- Run `node tools/dump.js | python3 tools/overlap.py <official text files>` before publishing.

## English (50 questions, 6 passages)
- Practice Tests 1 and 2 each have four passages with 10 questions and two with 5. The long ones run about 290 to 400 words and the short ones about 180 to 230.
- Tone: magazine-style essays, some in first person, on people, places, history, arts, and science.
- Grammar questions use one standard stem that asks for the most grammatically acceptable sentence. Others ask for the least redundant choice, the most logical transition, the clearest and most precise word, or the choice that keeps the tone.
- "No Change" is written in mixed case and appears where the original wording is a real option. It is sometimes correct.
- Rhetoric questions state the goal. Add or delete questions pair yes or no with a reason.
- The unscored questions were one whole 10-question passage in all four tests.

## Math (45 questions)
- Short, standalone stems, about one to three sentences, with figures, tables, or graphs on some.
- Order runs roughly from easy to hard. The hardest items combine two known ideas (composition, conics, expected value, simple logarithms, inverse functions) rather than long calculation.
- Wrong answers are intermediate results, sign slips, inverted ratios, or the wrong formula.
- The guide says 20% Integrating Essential Skills. Tests 2 to 4 match (8 of 41 scored). The Test 1 key marks 16 of 41. The app uses 20%.

## Reading (36 questions, 4 passages of 9)
- About 650 to 920 words a passage. Paired passages share that length.
- Test 1 opens with a literary narrative and has one informational pair. Test 2 has a literary pair and one informational passage with a table. In both tests, a table belongs to a single passage, not to a pair.
- Stems: what can reasonably be inferred, what a phrase most nearly means as used, the main purpose of a paragraph, what the passage states.
- Wrong answers: too narrow, true but not asked, wrong person or passage, reversed relationship, one step too far.
- The unscored questions were one whole passage in all four tests.

## Science (40 questions, 7 passages of 5 or 6)
- About 120 to 360 words plus figures. Mix of data, experiments, and conflicting viewpoints.
- Stems name the figure, table, or experiment and often ask which value is closest. Many pair yes or no with a reason.
- A few questions need basic outside knowledge. No calculator is allowed.
- The unscored questions were one whole 6-question passage in Tests 1 to 4.

## Diagnostic versus a full test
The diagnostic covers every skill once, so its passages carry more questions per word than a real passage, and its English and Reading passages are at the short end of the official range.

## Practice passages versus official ones
Short Reading passages (140 to 245 words) exist so that one skill can be practiced at a time. They are easier than official passages. Timed passages follow the official length and question count.
