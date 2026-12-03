# Claude job search kit

A job search run with [Claude Code](https://claude.com/claude-code). Claude finds live roles that match
you, checks them against your rules, writes a dossier for each, tailors your CV, prepares every form
answer, fills the application in your browser, and **stops before Submit**. It also keeps the tracker in
step with your inbox and builds interview prep packs.

Everything lives in plain Markdown and LaTeX in this repo, so you can read and correct every step.

## ⚠️ Keep your copy private

This repo will hold your CV, salary, visa status and every application. **A fork of a public repo is
public.** Make your own copy like this instead:

1. Click **Use this template → Create a new repository**, and choose **Private**.
2. Or from the terminal:
   ```bash
   gh repo create my-job-search --private --template ArnolFokam/claude-job-search-kit --clone
   ```

`/setup` checks this and warns you if your copy is public.

## Quick start

```bash
cd my-job-search
claude
```

Then, in Claude Code:

```
/setup
```

`/setup` asks for your CV (PDF, Word, LaTeX or a LinkedIn PDF export), reads it, asks what you want and
what you will not do, and fills three files:

| File | What it holds |
|---|---|
| `PROFILE.md` | Target roles, locations, salary, right to work, kill rules, never-claim list |
| `jobs/ANSWERS.md` | Every fact about you that may go on a form, each with its source |
| `jobs/cv/cv.tex` | Your CV, rebuilt in an ATS-friendly template |

Then find roles:

```
Run the job-harvest workflow
```

## What's inside

| Name | Kind | What it does |
|---|---|---|
| `setup` | skill | Personalises the repo for you from your CV and a short interview |
| `job-harvest` | workflow | Sweeps company job APIs (Greenhouse, Ashby, Lever, Workday, ...), LinkedIn and niche boards in parallel; reads each posting; drops anything that breaks a kill rule; checks each survivor is really live (and that the employer can sponsor, if you need it); writes a fact-checked dossier per role into `jobs/to-apply/` |
| `apply-pack` | skill | For one role: re-checks the posting, tailors the CV, writes a cover letter if there is a box for one, writes `application-form.md` with every answer traced to `ANSWERS.md`, then fills the portal in Chrome and hands over before Submit |
| `tailor-cv` | skill | Builds a role-specific CV from the base, using only claims the repo can source, and scores its keyword coverage |
| `rejection-check` | skill | Reads recent email, finds rejections, interview invites and offers, and moves folders and tracker rows to match |
| `interview-prep` | skill | Turns the reading an interviewer sends into Markdown, builds small runnable reproductions, and writes a mock-interviewer prompt that quizzes you on it |

Skills live in `.claude/skills/`, the workflow in `.claude/workflows/`. Rules Claude follows in every
session are in `CLAUDE.md`.

## How a role moves

```
jobs/to-apply/<company>/<role>/      harvested: README.md (dossier), job-description.md
        │  apply-pack: cv.tex, cv.pdf, cover-letter.pdf, application-form.md
        ▼  you press Submit
jobs/waiting/<company>/<role>/
        │  rejection-check reads your inbox
        ├──▶ jobs/interviewing/<company>/<role>/   stage-N-invitation.md, stage-N-debrief.md
        └──▶ jobs/rejected/<company>/<role>/       rejection.md
```

Folders move with `git mv`, so each role keeps its history. `jobs/JOB-APPLICATIONS.md` has one row per
role, and `jobs/JOB-APPLICATIONS-LOG.md` records what happened and when. Notes that outlive a single role
(sponsorship, people met, what the process was like) go in `companies/<company>.md`.

Starting files for all of these are in `templates/`.

## What Claude will never do here

- Press Submit, Apply, Send or Confirm on an application.
- Send an email or message without you saying "send".
- Create an account, enter a password, solve a CAPTCHA, or tick a consent box.
- Answer voluntary demographic questions for you.
- Claim anything that is not in `ANSWERS.md` or your base CV. A gap stays a gap and is listed for you.

These rules are in `CLAUDE.md` and repeated in each skill. Change them at your own risk.

## Requirements

| For | Needs |
|---|---|
| Everything | [Claude Code](https://claude.com/claude-code) |
| `job-harvest` | Claude Code's Workflow tool and web access |
| `tailor-cv` | `pdflatex` (TeX Live or MiKTeX) and `pdftotext` (poppler-utils) |
| `apply-pack` (fill stage) | The Claude in Chrome browser extension |
| `rejection-check` | A Gmail connector in Claude Code |
| `interview-prep` | `pandoc` and [`uv`](https://docs.astral.sh/uv/) |

`/setup` checks each one and tells you what is missing.

## Adapting it

- **Another country:** the right-to-work and sponsorship checks read `PROFILE.md`. Name your country's
  sponsor register there (or say sponsorship is not needed) and the workflow follows it.
- **Other kinds of job:** edit the target titles, keywords, boards and kill rules in `PROFILE.md`. Nothing
  in the skills assumes a field.
- **Portal traps:** when a form misbehaves in a new way, add it to `jobs/FORM-MECHANICS.md`. Every skill
  that fills forms reads it first.

## Licence

MIT. See `LICENSE`.
