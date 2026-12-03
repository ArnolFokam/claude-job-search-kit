---
name: tailor-cv
description: Build a role-specific CV from jobs/cv/cv.tex so it reads as written for one posting, using only claims the repo can source. Use when asked to tailor, build or fit a CV/resume to a job (for example a dossier in jobs/to-apply). Args (optional): {role: "path to the role folder"}
---

# tailor-cv

Build `cv.tex` and `cv.pdf` in the role's own folder. The goal: a recruiter reads it for six seconds
and thinks "this person has done what we ask", and there is not one claim the record cannot back.

## 1. Read (do not skim)

1. The role's `README.md` and `job-description.md`: the verbatim requirements, the duties, the fit table
   and the **Gaps** list. The gaps are the never-claim list for this application.
2. `jobs/cv/cv.tex` (base) and `jobs/cv/README.md` (per-role checklist).
3. `jobs/ANSWERS.md`, especially "The work, in words already used" and every 🚨 line, and the
   never-claim list in `PROFILE.md`.
4. One earlier tailored CV for style, if any exists (`ls jobs/*/*/*/cv.tex`).

## 2. Copy and change only these things

Copy the base into the role folder. **Never edit the base.**

| Change | Rule |
|---|---|
| `pdfsubject` | The actual role and employer |
| Profile | Rebuilt so the posting's own words (its requirements, its duties) sit in the first two sentences. Employer facts only if checked this session |
| Experience bullets | Reorder so the bullets that answer the posting come first. Rewording stays inside `ANSWERS.md` wording |
| Skills lines | Cut to the three things the posting asks for most |
| Sections | Drop what does not earn its place within the base's page count. Keep the base's structure |

## 3. Never, whatever the posting says

* Anything on the never-claim list in `PROFILE.md`, unless a later dated `ANSWERS.md` entry allows it.
* A number, scale or result that is not in `ANSWERS.md` or the base CV.
* Writing around a gap. A gap the CV cannot fill is left open and listed for the user.
* Anything else `ANSWERS.md` marks 🚨 for CVs (author positions, tense, project status, names to keep off).

## 4. Verify

1. **Evidence audit.** For every changed line, name the file and line that supports it. Cut what has none.
2. **Recruiter pass.** Read only the top third: does it say what the posting asks for?
3. **Compile** with `pdflatex cv.tex` twice from the role folder. Check the page count against the base,
   then read the text layer with `pdftotext cv.pdf -`. Keywords the posting names must appear as plain text.
4. **ATS coverage.** Write the posting's requirement terms to `ats-terms.txt` in the role folder (format
   in `jobs/cv/ats_score.py`), then `python3 jobs/cv/ats_score.py <role>/cv.pdf <role>/ats-terms.txt`.
   Report the score and every miss; a miss that is a real gap stays a miss.
5. Write the changes and the evidence audit as a comment block at the top of `cv.tex`.
6. Add a short "CV built" note to the role's `README.md`. Do not commit unless asked.

## 5. Report

What changed and why, the ATS score, the gaps still open, and anything the user must decide. One
paragraph and a list.
