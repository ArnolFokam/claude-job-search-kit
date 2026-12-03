#!/usr/bin/env python3
"""ATS keyword coverage of a CV PDF against a frozen term list.

Terms come from the advert body only (keep them in the role folder's ats-terms.txt). Matching is case-insensitive on the PDF's text layer
(`pdftotext`), substring match for terms longer than three characters, word-boundary match for
terms of three characters or fewer (LLM, SFT, GPU, AWS ...).

Term file format (one requirement per line):
    python
    pytorch|jax                 # interchangeable examples in the advert count as ONE term
    =ml                         # leading '=' forces word-boundary matching
    # comment lines and blank lines are ignored

Usage:
    python3 jobs/cv/ats_score.py <cv.pdf> <ats-terms.txt> [--json]
"""
import json
import re
import subprocess
import sys


def cv_text(pdf):
    raw = subprocess.run(["pdftotext", pdf, "-"], capture_output=True, text=True, check=True).stdout
    raw = re.sub(r"-\n(?=[a-z])", "", raw)  # undo end-of-line hyphenation
    raw = raw.replace("–", "-").replace("—", "-").replace("ﬁ", "fi").replace("ﬂ", "fl")
    return re.sub(r"\s+", " ", raw).lower()


def hit(alt, text):
    alt = alt.strip().lower()
    boundary = alt.startswith("=") or len(alt) <= 3
    alt = alt.lstrip("=")
    if boundary:
        return re.search(r"(?<![a-z0-9])" + re.escape(alt) + r"(?![a-z0-9])", text) is not None
    return re.sub(r"\s+", " ", alt) in text


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    pdf, terms_file = sys.argv[1], sys.argv[2]
    text = cv_text(pdf)
    hits, misses = [], []
    for line in open(terms_file, encoding="utf-8"):
        line = line.split("#", 1)[0].strip()
        if not line:
            continue
        (hits if any(hit(a, text) for a in line.split("|")) else misses).append(line)
    total = len(hits) + len(misses)
    score = round(100 * len(hits) / total, 1) if total else 0.0
    if "--json" in sys.argv:
        print(json.dumps({"score": score, "hits": len(hits), "total": total, "misses": misses}))
    else:
        print(f"ATS coverage: {len(hits)}/{total} = {score}%")
        for m in misses:
            print("  MISS", m)


if __name__ == "__main__":
    main()
