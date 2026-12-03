---
name: interview-prep
description: Build an interview prep pack for one role - the reading material converted to Markdown, small runnable reproductions of anything technical, and a system prompt for a mock-interviewer agent that quizzes the user on it. Use when an interview invitation names papers, posts, docs or a topic to prepare, or when asked to prep for an interview. Args (optional) {role: "path to the role folder", materials: ["URLs or file paths"]}.
---

# interview-prep

Make a separate repo for the prep, so it can have its own Python environment and be opened on its own:
`~/projects/<company>-<stage>-prep/` (ask if they want it elsewhere). Link it from the role folder's
`stage-N-invitation.md`.

## 1. Gather

1. Read the role folder: `README.md`, `job-description.md`, the latest `stage-N-invitation.md`. Write down
   the **format** (who, how long, what they will assess) in the interviewer's own words.
2. Collect the materials: the URLs or files the invitation names, plus anything in `args.materials`.
   If the invitation says "section X only", note it: you will convert only that part.
3. Download originals into `sources/` (PDF and, for arXiv, also the HTML version, which converts better).

## 2. Convert to Markdown (`docs/`)

One `.md` per document, built by a script (`scripts/build_docs.py`) so it can be re-run:

- HTML (blogs, arXiv HTML): `pandoc -f html -t gfm`, then strip navigation, footers and empty links.
  Download the images into `docs/figures/` and point the Markdown at them.
- PDF only: `pdftotext -layout`, rejoin wrapped lines, rebuild headings and bullets. Render each page
  that holds a figure caption with `pdftoppm -png -r 110` into `docs/figures/`.
- Trim to the assigned section if the invitation limits it, keeping its references.
- Put the source URL and "converted automatically: check numbers against the PDF" at the top of each file.

Check each output by eye: headings present, equations readable, no lost sections, every figure linked.

## 3. Make it runnable (`experiments/`)

Only if the material has methods or claims that a small experiment can make concrete:

- `uv init`, pin Python, add only what the experiments need. Prefer CPU and free local models.
- One folder per experiment, each with a docstring saying **what it keeps from the source and what it
  changes**, and a one-line command to run it.
- Anything that spends API money: build it, check it constructs, but **do not run it** without the
  user's OK. Give the smoke-test command (`--limit 2`).
- When a reproduction behaves differently from the paper, keep the finding and write it up: it is a
  good thing to discuss in the interview.

## 4. The mock interviewer (`DISCUSSION_AGENT_PROMPT.md`)

A system prompt for a fresh Claude Code session started in the prep folder. It must include:

1. **The interview:** date, length, interviewers' roles, format and assessment criteria, verbatim.
2. **The material:** each file in `docs/` with one line on what it is. "Ground every factual claim in
   these files and cite the section or figure. If it is not in the documents, say so."
3. **How to run it:** start by asking how much time the user has and which part they want. Act like the
   interviewers: one question at a time, broad first, then push on mechanism, evidence, the weakest
   point and what would change their mind.
4. **Never hand over the answer:** the smallest useful nudge (a section pointer, a narrower question),
   then let them try again. Explain fully only when asked, or after two nudges, then ask them to restate it.
5. **The angle the interviewers care about** (e.g. strategy, product, system design, ethics); push on it
   every time.
6. **Ground to cover**, per document: the claims, the method, the evidence, the limits, and the
   questions a sharp interviewer would ask. Tell the agent to pick from it, never read it out.
7. **Behavioural questions** suited to the role, if the format includes them.
8. **Feedback** at the end of each part: three things done well, the three biggest gaps (each with the
   section that fills it), one question they should expect but were not asked, and a 1-5 score on
   accuracy, depth, critical judgement and clarity.

## 5. Finish

- `README.md` in the prep repo: a table of documents (Markdown and original), set-up commands, each
  experiment with its cost, and the launch line for the mock interviewer.
- `git init`, commit, `code .` to open it.
- Give the user the launch prompt:
  > Read DISCUSSION_AGENT_PROMPT.md and adopt it as your instructions for this session. Then read every
  > file in docs/ in full before saying anything. When ready, confirm in one line what you have read,
  > then ask me how much time I have and which part I want to start with.
- Offer to add a calendar reminder the evening before, if a calendar connector is available.
