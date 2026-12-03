---
name: setup
description: Personalise this job-search repo for the person who copied it. Reads their CV, asks what they want and what they will not do, then fills PROFILE.md, jobs/ANSWERS.md and the base CV jobs/cv/cv.tex. Use on first run, when PROFILE.md still says SETUP-NOT-DONE, or when asked to set up, personalise or re-profile the repo. Args (optional) {cv: "path to the CV file"}.
---

# setup

Turn a fresh copy of this repo into the user's own. Everything the other skills do depends on three
files, and this skill writes all three:

| File | What it must contain when you are done |
|---|---|
| `PROFILE.md` | Every `TODO` replaced, or left as `TODO` on purpose with a note saying why |
| `jobs/ANSWERS.md` | Every fact from the CV and the interview, each with its source and today's date |
| `jobs/cv/cv.tex` | Their CV in the template's format, compiling to a clean PDF |

**Rule zero: never invent.** A fact that is not in the CV and that the user did not tell you stays
`TODO`. A plausible guess is still a guess.

## 0. Privacy check (before reading anything personal)

```bash
gh repo view --json visibility,isTemplate -q '.visibility' 2>/dev/null || echo "no GitHub remote"
```

If it prints `PUBLIC`, stop and tell the user, in one short paragraph:
- this repo is about to hold their CV, salary, visa status and every application;
- a public fork shows all of it to anyone;
- the fix: create a **private** repo from the template ("Use this template" → Private), or run
  `gh repo edit --visibility private` on their copy.

Carry on only once they say it is private, or say plainly that they accept it being public.

## 1. Read the CV

Ask for the CV if `args.cv` is not given: a PDF, DOCX, LaTeX or Markdown file, or a LinkedIn
"Save to PDF" export. Then read it in full:

- PDF: `pdftotext -layout <file> -`
- DOCX: `pandoc <file> -t markdown`
- Anything else: read it directly.

Write down every fact: each job (employer, title, dates, location, what they did, with numbers),
each degree, each publication, each project and its link, each skill and where it was used.

## 2. Interview them

Use `AskUserQuestion`, four questions at a time at most, and only ask what the CV did not answer.
Offer concrete options and let them type their own. Cover, in this order:

1. **Target:** titles, locations, remote or on-site, seniority.
2. **Money and terms:** salary range and the one number to type when a form forces it; contract types
   they accept; notice period; earliest start.
3. **Right to work:** which country; whether they need sponsorship; the exact wording they want for
   "Do you have the right to work here?" and "Will you need sponsorship?". If they need sponsorship in
   the UK, the check is the gov.uk "Register of licensed sponsors: workers" CSV; for other countries,
   ask how they check, or search for the official register and confirm it with them.
4. **Kill rules:** what makes a job a no. Start from the defaults in `PROFILE.md` and ask which to
   keep, drop or add (clearance, PhD required, fixed-term, travel, on-call, industries).
5. **Never claim:** skills or tools that keep showing up in job ads that they have **not** used.
   Ask for them directly: "Which of these have you never used: ...?" listing tools common in their
   target ads that are absent from the CV.
6. **Strengths:** which three to five things from the CV they most want to be hired for.
7. **Where to look:** companies to watch, boards that work in their field, companies to skip.
8. **Writing:** show the defaults under "Writing preferences" in `PROFILE.md` and ask what to change.
9. **Form basics** (they may decline any): legal name as on forms, the email and phone number to use
   on applications, how they heard about roles, pronouns. Never ask for passwords, ID numbers or bank
   details.

Never ask about protected characteristics (ethnicity, disability, religion, and the like). If they
volunteer answers for demographic forms, record them in `ANSWERS.md` under the section that says the
user enters them personally.

## 3. Write the files

1. **`PROFILE.md`:** fill every section. Keep the headings exactly as they are; the workflow reads
   them. Delete the `SETUP-NOT-DONE` line only when Who, What you want and Right to work are filled.
2. **`jobs/ANSWERS.md`:** fill the template's sections. Every entry carries its source in brackets:
   `(CV)`, `(user, <date>)`. Copy the CV's achievement lines word for word into "The work, in words
   already used"; those are the phrases later skills may reuse.
3. **`jobs/cv/cv.tex`:** rebuild their CV in the template's macros. Same content as their CV; do not
   improve claims. Set `pdfauthor`, `pdftitle` and the contact line. Then:
   ```bash
   cd jobs/cv && pdflatex -interaction=nonstopmode cv.tex >/dev/null && pdflatex -interaction=nonstopmode cv.tex >/dev/null
   pdftotext cv.pdf - | head -40
   ```
   Check that the name, every employer and every degree come out as plain text.
4. **`jobs/JOB-APPLICATIONS.md`:** set the header date to today.
5. Append a "Setup" section to `jobs/JOB-APPLICATIONS-LOG.md`: date, the CV file used, and every
   `TODO` left open.

## 4. Check the tools the other skills need

Report each as ready or missing, with the fix:

| Needed by | Check |
|---|---|
| `tailor-cv` | `pdflatex --version`, `pdftotext -v` (poppler-utils) |
| `job-harvest` | the Workflow tool and web access |
| `apply-pack` | Claude in Chrome connected (`tabs_context_mcp` answers) |
| `rejection-check` | a Gmail connector (`search_threads` answers) |
| `interview-prep` | `pandoc --version`, `uv --version` |

## 5. Report

One short message: what was filled, the `TODO`s left and why, and the tools missing. Then suggest the
first run: *"Run the job-harvest workflow to fill jobs/to-apply."* Do not commit unless asked.
