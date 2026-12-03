# Base CV

`cv.tex` is the base CV. `/setup` rebuilds it from yours. **Never edit it for a single role:** every
application starts from a copy placed in the role's own folder (the `tailor-cv` skill does this).

## Build

```bash
pdflatex cv.tex && pdflatex cv.tex
pdftotext cv.pdf - | head -40     # what an applicant tracking system will read
```

## Rules this template keeps

- One column, no icons, no tables for layout: parsers read it in order.
- No `\LaTeX` or `\TeX` logo macros: they extract as "LTEX" and "TEX".
- Links are written out as text as well as linked: a hyperlink target never reaches the text layer.
- `\needspace` on section headings, so a heading is never stranded at the foot of a page.
- A skills line under each entry, so every skill sits under the work that shows it.

## Before sending, per role (`tailor-cv` does this)

1. Set `pdfsubject` to the actual role and employer.
2. Put the posting's own words in the first two sentences of the profile.
3. Reorder bullets so the ones that answer the posting come first.
4. Cut each skills line to the three things the posting asks for most.
5. Check ATS coverage: `python3 jobs/cv/ats_score.py <role>/cv.pdf <role>/ats-terms.txt`.
