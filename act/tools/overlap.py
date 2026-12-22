#!/usr/bin/env python3
"""Check that app text does not copy the official tests.
Usage: node tools/dump.js | python3 tools/overlap.py official1.txt official2.txt ...
The official texts stay outside this repository. Prints every run of N or more words that both share."""
import re, sys
N = 6
words = lambda t: re.findall(r"[a-z0-9']+", t.lower().replace("\u2019", "'").replace("\u200c", ""))
# Standard question wording that every ACT form repeats
STOCK = [" ".join(words(x)) for x in open(__file__.replace("overlap.py", "stock-stems.txt"), encoding="utf-8")]
official = set()
for f in sys.argv[1:]:
    w = words(open(f, encoding="utf-8").read())
    official.update(tuple(w[i:i + N]) for i in range(len(w) - N + 1))
hits = 0
for line in sys.stdin:
    ident, _, text = line.partition("\t")
    w = words(text); i = 0
    while i <= len(w) - N:
        if tuple(w[i:i + N]) in official:
            j = i + N
            while j < len(w) and tuple(w[j - N + 1:j + 1]) in official: j += 1
            run = " ".join(w[i:j])
            # stock wording may explain a run only if at most 3 other words are left over
            left = min([len(run.replace(s, " ").split()) for s in STOCK if s and s in run] or [99])
            if left > 3 and not any(run in s for s in STOCK if s): hits += 1; print(ident, "|", run)
            i = j
        else: i += 1
print(f"{hits} shared runs of {N}+ words outside standard question wording")
sys.exit(bool(hits))
