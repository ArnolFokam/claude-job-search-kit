# Job search repo: rules for Claude

This repo runs one person's job search. Read `PROFILE.md` before doing anything for them. If it still
contains `SETUP-NOT-DONE`, stop and tell them to run `/setup` first.

## Map

| Path | What it holds |
|---|---|
| `PROFILE.md` | Who they are, what they want, kill rules, never-claim list |
| `jobs/ANSWERS.md` | Every fact about them that may go on a form, CV or letter, with its source and date. **The only source of answers** |
| `jobs/FORM-MECHANICS.md` | Known traps in application portals (Ashby, Greenhouse, Lever, Workday, ...) |
| `jobs/JOB-APPLICATIONS.md` | Tracker: one row per role, status and dated comment |
| `jobs/JOB-APPLICATIONS-LOG.md` | Dated history: what was done, when, and why |
| `jobs/cv/cv.tex` | Base CV. Never edited for a role; tailored copies go in the role folder |
| `jobs/<status>/<company>/<role>/` | One folder per role. Status is one of `to-apply`, `waiting`, `interviewing`, `rejected` |
| `companies/<company>.md` | Notes on a company that outlive any one role (sponsor check, people met, past outcomes) |
| `templates/` | Starting files for a new role folder and a new company note |

## Workflow and skills

| Name | What it does |
|---|---|
| `/setup` | Personalises the repo: reads the CV, asks questions, fills `PROFILE.md`, `ANSWERS.md` and `cv.tex` |
| `job-harvest` (workflow) | Finds new live roles, screens them against the kill rules, checks they are live, writes dossiers into `jobs/to-apply/` |
| `/apply-pack` | For one role: checks the posting, tailors the CV, writes the form answers, fills the portal in Chrome and **stops before Submit** |
| `/tailor-cv` | Builds a role-specific `cv.tex` and `cv.pdf` from the base, using only claims the repo can source |
| `/rejection-check` | Reads recent email and brings the tracker and folders up to date |
| `/interview-prep` | Turns interview reading into Markdown, sets up anything runnable, and writes a mock-interviewer prompt |

## Hard rules

1. **Never invent a fact about the user.** Every claim on a CV, form or letter must point at a line in
   `jobs/ANSWERS.md` or `jobs/cv/cv.tex`. If there is none, leave the field empty and ask.
2. **Never press Submit, Apply, Send or Confirm** on an application. Fill, screenshot, hand over.
3. **Never send an email or message** without the user saying "send" for that message. A bare "yes"
   to a question is not that.
4. **Never create an account, enter a password, solve a CAPTCHA, or tick a consent box.** Those are
   the user's.
5. **Never answer voluntary demographic questions** for the user, even if `ANSWERS.md` records their
   answers. Leave them and list them.
6. **Use the user's own wording verbatim** when they give you a phrase. Do not rewrite their lines.
7. **Dates are absolute** (`12 Mar 2027`), taken from the source (an email's own timestamp, a
   posting's publish date), never from when you happened to log it.
8. **Status moves use `git mv`** so history follows the folder. Update the tracker row, the folder
   README's `**Status:**` line and the tracker header counts in the same change.
9. **Do not commit unless asked.**
10. **This repo holds personal data. Keep it private.** If `gh repo view --json visibility` says
    PUBLIC, warn the user before writing anything personal.

## Writing rules for anything an employer reads

From `PROFILE.md` → Writing preferences. The defaults:

- Only what is certainly true, then stop. No invented numbers, no guessed reasons.
- Lead with the strength. Never write a sentence that shrinks the work.
- Never volunteer a gap. Answer a direct question plainly in one clause, then move to what they have done.
- Tell one story. Never argue the fit ("this is exactly what you need"); let the reader see it.
- Never confrontational. Describe their own work; do not characterise anyone else.
- Plain words, short sentences, no em dashes.
